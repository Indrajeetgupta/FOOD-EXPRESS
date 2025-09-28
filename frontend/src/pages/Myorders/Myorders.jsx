import React, { useContext, useEffect, useState } from 'react';
import "./Myorders.css";
import { StoreContext } from '../../Context/StoreContext';
import axios from 'axios';
import { assets } from '../../assets/assets';
import MapModal from './MapModal.jsx';

const Myorders = () => {
    const { url, token } = useContext(StoreContext);
    const [data, setData] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const fetchOrders = async () => {
        const response = await axios.post(url + "/api/order/userorders", {}, { headers: { token } });
        setData(response.data.data);
        console.log(response.data.data);
    };

    useEffect(() => {
        if (token) {
            fetchOrders();
        }
    }, [token]);

    return (
        <div className='my-orders'>
            <h2>My Orders</h2>
            <div className="container">
                {data.map((order, index) => (
                    <div key={index} className="my-order-orders">
                        <img src={assets.parcel_icon} alt="" />
                        <p>{order.items.map((item, idx) => (
                            idx === order.items.length - 1
                                ? `${item.name} x ${item.quantity}`
                                : `${item.name} x ${item.quantity}, `
                        ))}</p>
                        <p>${order.amount}.00</p>
                        <p>Items: {order.items.length}</p>
                        <p><span>&#x25cf;</span><b> {order.status}</b></p>
                        <button onClick={() => setSelectedOrder(order)}>Track Order</button>
                    </div>
                ))}
            </div>
            {selectedOrder && (
                <MapModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
            )}
        </div>
    );
};

export default Myorders;
