import React from "react";
import { FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

export default function Footer() {
    const usefulLinks = [
        ["Blog", "Privacy", "Terms", "FAQs", "Security", "Contact"],
        ["Partner", "Franchise", "Seller", "Warehouse", "Deliver", "Resources"],
        ["Recipes", "Bistro", "District", "Blinkit Ambulance"],
    ];

    const categories = [
        [
            "Vegetables & Fruits",
            "Cold Drinks & Juices",
            "Bakery & Biscuits",
            "Dry Fruits, Masala & Oil",
            "Paan Corner",
            "Pharma & Wellness",
            "Personal Care",
            "Kitchen & Dining",
            "Stationery Needs",
            "Print Store",
        ],
        [
            "Dairy & Breakfast",
            "Instant & Frozen Food",
            "Sweet Tooth",
            "Sauces & Spreads",
            "Organic & Premium",
            "Cleaning Essentials",
            "Pet Care",
            "Fashion & Accessories",
            "Books",
            "E-Gift Cards",
        ],
        [
            "Munchies",
            "Tea, Coffee & Milk Drinks",
            "Atta, Rice & Dal",
            "Chicken, Meat & Fish",
            "Baby Care",
            "Home Furnishing & Decor",
            "Beauty & Cosmetics",
            "Electronics & Electricals",
            "Toys & Games",
            "Rakhi Gifts",
        ],
    ];

    return (
        <footer className="bg-gray-100 text-gray-600 text-sm">
            <div className="max-w-7xl mx-auto px-5 py-10">

                {/* TOP SECTION */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

                    {/* Useful Links */}
                    <div>
                        <h2 className="font-semibold text-black mb-4 text-lg">
                            Useful Links
                        </h2>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {usefulLinks.map((col, i) => (
                                <ul key={i} className="space-y-2">
                                    {col.map((item, index) => (
                                        <li key={index} className="hover:text-black cursor-pointer">
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            ))}
                        </div>
                    </div>

                    {/* Categories */}
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-semibold text-black text-lg">
                                Categories
                            </h2>
                            <span className="text-green-600 cursor-pointer text-sm">
                                See all
                            </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {categories.map((col, i) => (
                                <ul key={i} className="space-y-2">
                                    {col.map((item, index) => (
                                        <li key={index} className="hover:text-black cursor-pointer">
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            ))}
                        </div>
                    </div>
                </div>

                {/* BOTTOM SECTION */}
                <div className="border-t mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-5">

                    <p className="text-center md:text-left">
                        © Blinkit Commerce Private Limited, 2016-2026
                    </p>

                    {/* App Buttons */}
                    <div className="flex items-center gap-3">
                        <span className="font-medium text-black">Download App</span>

                        <img
                            src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
                            alt="appstore"
                            className="h-10"
                        />

                        <img
                            src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                            alt="playstore"
                            className="h-10"
                        />
                    </div>

                    {/* Social Icons */}
                    <div className="flex gap-4 text-lg">
                        <div className="bg-black text-white p-2 rounded-full cursor-pointer">
                            <FaFacebookF />
                        </div>
                        <div className="bg-black text-white p-2 rounded-full cursor-pointer">
                            <FaXTwitter />
                        </div>
                        <div className="bg-black text-white p-2 rounded-full cursor-pointer">
                            <FaInstagram />
                        </div>
                        <div className="bg-black text-white p-2 rounded-full cursor-pointer">
                            <FaLinkedinIn />
                        </div>
                    </div>
                </div>

                {/* DISCLAIMER */}
                <p className="text-xs text-gray-500 mt-6 leading-relaxed text-center md:text-left">
                    “Blinkit” is owned & managed by "Blink Commerce Private Limited" and is not related,
                    linked or interconnected in whatsoever manner or nature, to “GROFFR.COM” which is a
                    real estate services business operated by “Redstone Consultancy Services Private Limited”.
                </p>

            </div>
        </footer>
    );
}