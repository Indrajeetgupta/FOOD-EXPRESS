import orderModel from "../model/orderModel.js";
import userModel from "../model/userModel.js";
import Stripe from "stripe";
import axios from "axios";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
//placing order using frontend

const frontend_url ="https://food-express-frontend-pkqr.onrender.com"
// const frontend_url = "http://localhost:5173"

// Hardcoded restaurant location (example: New Delhi)
const RESTAURANT_COORDS = [77.209, 28.6139]; // [lng, lat]

// Helper function to geocode address using ORS
async function geocodeAddress(address) {
    const apiKey = process.env.ORS_API;
    const query = `${address.street}, ${address.city}, ${address.state}, ${address.country}, ${address.zipcode}`;
    const url = `https://api.openrouteservice.org/geocode/search?api_key=${apiKey}&text=${encodeURIComponent(query)}`;
    const res = await axios.get(url);
    if (res.data.features && res.data.features.length > 0) {
        return res.data.features[0].geometry.coordinates; // [lng, lat]
    }
    throw new Error("Geocoding failed");
}

const placeOrder = async (req,res)=>{
    try {
        const newOrder = new orderModel({
            userId:req.body.userId,
            items:req.body.items,
            amount:req.body.amount,
            address:req.body.address
        })

        // Geocode address and store in order
        const destCoords = await geocodeAddress(req.body.address);
        newOrder.destinationCoords = destCoords;

        await newOrder.save();
        await userModel.findByIdAndUpdate(req.body.userId,{cartData:{}});

        const line_items = req.body.items.map((item)=>({
            price_data:{
                currency:"inr",
                product_data:{
                    name:item.name
                },
                unit_amount:item.price*100*80
            },
            quantity:item.quantity
        }))
        line_items.push({
            price_data:{
                currency:"inr",
                product_data:{
                    name:"Delivery Charges"
                },
                unit_amount:2*100*80
            },
            quantity:1
        })
        const session = await stripe.checkout.sessions.create({
            line_items:line_items,
            mode:'payment',
            success_url:`${frontend_url}/verify/?success=true&orderId=${newOrder._id}`, 
            cancel_url:`${frontend_url}/verify/?success=false&orderId=${newOrder._id}`,
        })
        res.json({success:true,session_url:session.url})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

const verifyOrder = async(req,res)=>{
    const{orderId,success}=req.body;
    try {
        if(success=="true"){
            await orderModel.findByIdAndUpdate(orderId,{payment:true});
            res.json({success:true,message:"paid"})
        }
        else{
        await orderModel.findByIdAndDelete(orderId);
        res.json({success:false,message:"Not paid"})
        }
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

//users orders for frontend
const userOrders = async(req,res)=>{
    try {
        const orders = await orderModel.find({userId:req.body.userId});
        res.json({success:true,data:orders})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

//listing orders from admin panel
const listOrders= async(req,res)=>{
    try {
        const orders = await orderModel.find({})
        res.json({success:true,data:orders})
    } catch (error) {
        console.log(error)
        res.json({success:false,message:"Error"})
    }
}

//api for updating order status
const updateStatus = async(req,res)=>{
    try {
        await orderModel.findByIdAndUpdate(req.body.orderId,{status:req.body.status})
        res.json({success:true,message:"status Updated"})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"ERROR"})
    }
}

// Endpoint to get route coordinates for an order
const getOrderRoute = async (req, res) => {
    try {
        const order = await orderModel.findById(req.params.id);
        if (!order || !order.destinationCoords) {
            return res.status(404).json({ success: false, message: "Order or destination not found" });
        }
        const apiKey = process.env.ORS_API;
        const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${apiKey}`;
        const body = {
            coordinates: [
                RESTAURANT_COORDS,
                order.destinationCoords
            ]
        };
        const orsRes = await axios.post(url, body);
        res.json({
            success: true,
            route: orsRes.data.features[0].geometry.coordinates,
            source: RESTAURANT_COORDS,
            destination: order.destinationCoords
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Route fetch error" });
    }
}

export {placeOrder,verifyOrder,userOrders,listOrders,updateStatus, getOrderRoute};
