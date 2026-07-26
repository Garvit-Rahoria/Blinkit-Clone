import React, { createContext, useState } from 'react'
const StoreContext = createContext();

export default function Context({children}) {

    const [cart,setCart] = useState([]);

    function addToCart(payload){
        setCart((prevCart) => {
            const existingItem = prevCart.find((item) => item.productId === payload.productId);

            if (existingItem) {
                return prevCart.map((item) =>
                    item.productId === payload.productId
                        ? { ...item, cartQuantity: item.cartQuantity + 1 }
                        : item
                );
            }

            return [...prevCart, { ...payload, cartQuantity: 1 }];
        });
    }

    function increaseQuantity(productId) {
        setCart((prevCart) =>
            prevCart.map((item) =>
                item.productId === productId
                    ? { ...item, cartQuantity: item.cartQuantity + 1 }
                    : item
            )
        );
    }

    function decreaseQuantity(productId) {
        setCart((prevCart) =>
            prevCart
                .map((item) =>
                    item.productId === productId
                        ? { ...item, cartQuantity: item.cartQuantity - 1 }
                        : item
                )
                .filter((item) => item.cartQuantity > 0)
        );
    }

    function removeFromCart(productId) {
        setCart((prevCart) => prevCart.filter((item) => item.productId !== productId));
    }

    return (
        <StoreContext.Provider value={{cart, addToCart, increaseQuantity, decreaseQuantity, removeFromCart}}>
            {children}
        </StoreContext.Provider>
    )
}

export {StoreContext}
