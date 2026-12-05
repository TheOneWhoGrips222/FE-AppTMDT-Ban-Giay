const IMG = [
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=800&auto=format&fit=crop&q=60",
];

export const dataProduct = [
    {
        id: 1, name: "Nike Air Force 1 '07 SE Premium", price: 3200000, oldPrice: 3519000,
        images: [IMG[0], IMG[1], IMG[2]], category_id: 1, brand_id: 1,
        variants: [
            { id: 101, size: 39, color: "White", stock: 5 },
            { id: 102, size: 40, color: "White", stock: 0 },
            { id: 103, size: 41, color: "White", stock: 12 },
            { id: 104, size: 40, color: "Black", stock: 7 },
            { id: 105, size: 41, color: "Black", stock: 3 },
        ],
        description: "Thiết kế huyền thoại với chất liệu da cao cấp, đế đệm Air êm ái, phù hợp đi học, đi chơi hằng ngày.",
        isFeatured: true,
    },
    {
        id: 2, name: "Adidas Ultraboost Light", price: 2400000, oldPrice: 2800000,
        images: [IMG[1], IMG[0], IMG[2]], category_id: 2, brand_id: 2,
        variants: [
            { id: 201, size: 40, color: "Grey", stock: 8 },
            { id: 202, size: 41, color: "Grey", stock: 4 },
            { id: 203, size: 42, color: "Grey", stock: 0 },
        ],
        description: "Giày chạy bộ với công nghệ đệm Boost nhẹ, hoàn trả năng lượng tốt, thân giày Primeknit ôm chân.",
        isFeatured: true,
    },
    {
        id: 3, name: "Converse Chuck 70 High", price: 1450000, oldPrice: 1450000,
        images: [IMG[2], IMG[0], IMG[1]], category_id: 4, brand_id: 5,
        variants: [
            { id: 301, size: 39, color: "Black", stock: 10 },
            { id: 302, size: 40, color: "Black", stock: 6 },
            { id: 303, size: 41, color: "Black", stock: 2 },
        ],
        description: "Phiên bản Chuck 70 cổ cao với canvas dày, đế cao su bền, phong cách cổ điển.",
        isFeatured: true,
    },
    {
        id: 4, name: "Puma RS-X Reinvention", price: 2100000, oldPrice: 2500000,
        images: [IMG[0], IMG[2], IMG[1]], category_id: 1, brand_id: 4,
        variants: [
            { id: 401, size: 40, color: "White", stock: 9 },
            { id: 402, size: 41, color: "White", stock: 5 },
        ],
        description: "Sneaker dáng chunky nổi bật, đế RS êm, phối màu trẻ trung.",
        isFeatured: false,
    },
    {
        id: 5, name: "Jordan 1 Mid Chicago", price: 4200000, oldPrice: 4500000,
        images: [IMG[1], IMG[2], IMG[0]], category_id: 3, brand_id: 10,
        variants: [
            { id: 501, size: 41, color: "Red", stock: 3 },
            { id: 502, size: 42, color: "Red", stock: 1 },
        ],
        description: "Giày bóng rổ biểu tượng, cổ lửng, ôm cổ chân chắc chắn.",
        isFeatured: false,
    },
];