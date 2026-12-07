const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: './config/.env' });

// Import models
const User = require('../models/user');
const Category = require('../models/category');
const Product = require('../models/product');
const Order = require('../models/order');
const Review = require('../models/review');

// Connect to MongoDB
const connectDatabase = () => {
    mongoose.connect(process.env.DB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    }).then(con => {
        console.log(`MongoDB Database connected with HOST: ${con.connection.host}`);
    }).catch(err => {
        console.log(`MongoDB Error: ${err}`);
        process.exit(1);
    });
};

// Sample data
const sampleUsers = [
    {
        email: 'admin@XMKT Reads.com',
        password: 'Admin@123',
        role: 'admin',
        status: 'active',
        authProvider: 'email',
        first_name: 'Admin',
        last_name: 'User',
        gender: 'Male',
        avatar: [
            {
                public_id: 'admin-avatar',
                url: 'https://via.placeholder.com/150?text=Admin'
            }
        ]
    },
    {
        email: 'customer1@XMKT Reads.com',
        password: 'Customer@123',
        role: 'user',
        status: 'active',
        authProvider: 'email',
        first_name: 'John',
        last_name: 'Doe',
        gender: 'Male',
        avatar: [
            {
                public_id: 'customer1-avatar',
                url: 'https://via.placeholder.com/150?text=John'
            }
        ]
    },
    {
        email: 'customer2@XMKT Reads.com',
        password: 'Customer@123',
        role: 'user',
        status: 'active',
        authProvider: 'email',
        first_name: 'Jane',
        last_name: 'Smith',
        gender: 'Female',
        avatar: [
            {
                public_id: 'customer2-avatar',
                url: 'https://via.placeholder.com/150?text=Jane'
            }
        ]
    }
];

const sampleCategories = [
    {
        name: 'Fuel',
        description: 'Premium fuel products for high performance',
        images: [
            {
                public_id: 'category-fuel-1',
                url: 'https://via.placeholder.com/300?text=Fuel'
            }
        ]
    },
    {
        name: 'Oil',
        description: 'Engine oils and lubricants',
        images: [
            {
                public_id: 'category-oil-1',
                url: 'https://via.placeholder.com/300?text=Oil'
            }
        ]
    },
    {
        name: 'Additives',
        description: 'Performance additives and boosters',
        images: [
            {
                public_id: 'category-additives-1',
                url: 'https://via.placeholder.com/300?text=Additives'
            }
        ]
    },
    {
        name: 'Accessories',
        description: 'Motorsport accessories and gear',
        images: [
            {
                public_id: 'category-accessories-1',
                url: 'https://via.placeholder.com/300?text=Accessories'
            }
        ]
    }
];

// Seeding function
const seedDatabase = async () => {
    try {
        console.log('Starting database seeding...');

        // Clear existing data
        await User.deleteMany({});
        await Category.deleteMany({});
        await Product.deleteMany({});
        await Order.deleteMany({});
        await Review.deleteMany({});
        console.log('Cleared existing data');

        // Insert users
        const users = await User.insertMany(sampleUsers);
        console.log(`✓ Created ${users.length} users`);

        // Insert categories
        const categories = await Category.insertMany(sampleCategories);
        console.log(`✓ Created ${categories.length} categories`);

        // Create sample products with references to categories
        const sampleProducts = [
            {
                name: 'Premium Octane Fuel',
                price: 5.99,
                description: 'High octane racing fuel for maximum performance',
                category: categories[0]._id,
                stock: 100,
                images: [
                    {
                        public_id: 'product-fuel-1',
                        url: 'https://via.placeholder.com/400?text=Premium+Fuel'
                    }
                ]
            },
            {
                name: 'Synthetic Engine Oil 5W-30',
                price: 29.99,
                description: 'Fully synthetic engine oil for turbocharged engines',
                category: categories[1]._id,
                stock: 50,
                images: [
                    {
                        public_id: 'product-oil-1',
                        url: 'https://via.placeholder.com/400?text=Synthetic+Oil'
                    }
                ]
            },
            {
                name: 'Performance Booster Additive',
                price: 19.99,
                description: 'Increases power and efficiency by 15%',
                category: categories[2]._id,
                stock: 75,
                images: [
                    {
                        public_id: 'product-additive-1',
                        url: 'https://via.placeholder.com/400?text=Booster+Additive'
                    }
                ]
            },
            {
                name: 'Racing Gloves Premium',
                price: 89.99,
                description: 'Professional racing gloves with grip enhancement',
                category: categories[3]._id,
                stock: 30,
                images: [
                    {
                        public_id: 'product-gloves-1',
                        url: 'https://via.placeholder.com/400?text=Racing+Gloves'
                    }
                ]
            },
            {
                name: 'Diesel Fuel Pro',
                price: 4.99,
                description: 'Optimized diesel fuel with enhanced combustion',
                category: categories[0]._id,
                stock: 120,
                images: [
                    {
                        public_id: 'product-diesel-1',
                        url: 'https://via.placeholder.com/400?text=Diesel+Fuel'
                    }
                ]
            },
            {
                name: 'Motor Cooling System Additive',
                price: 24.99,
                description: 'Prevents overheating and improves cooling efficiency',
                category: categories[2]._id,
                stock: 60,
                images: [
                    {
                        public_id: 'product-coolant-1',
                        url: 'https://via.placeholder.com/400?text=Cooling+Additive'
                    }
                ]
            }
        ];

        const products = await Product.insertMany(sampleProducts);
        console.log(`✓ Created ${products.length} products`);

        // Create sample orders
        const sampleOrders = [
            {
                shippingInfo: {
                    address: '123 Main Street',
                    city: 'New York',
                    phoneNo: '+1-555-0001',
                    postalCode: '10001',
                    country: 'USA'
                },
                user: users[1]._id,
                orderItems: [
                    {
                        name: products[0].name,
                        quantity: 2,
                        image: products[0].images[0].url,
                        price: products[0].price,
                        product: products[0]._id
                    },
                    {
                        name: products[1].name,
                        quantity: 1,
                        image: products[1].images[0].url,
                        price: products[1].price,
                        product: products[1]._id
                    }
                ],
                paymentInfo: {
                    id: 'PAYMENT_ID_001',
                    status: 'Success'
                },
                paidAt: new Date(),
                itemsPrice: (products[0].price * 2) + products[1].price,
                taxPrice: ((products[0].price * 2) + products[1].price) * 0.1,
                shippingPrice: 10,
                totalPrice: ((products[0].price * 2) + products[1].price) + 10 + (((products[0].price * 2) + products[1].price) * 0.1),
                orderStatus: 'Processing',
                deliveredAt: null
            }
        ];

        const orders = await Order.insertMany(sampleOrders);
        console.log(`✓ Created ${orders.length} orders`);

        // Create sample reviews
        const sampleReviews = [
            {
                user: users[1]._id,
                product: products[0]._id,
                order: orders[0]._id,
                rating: 5,
                comment: 'Excellent fuel quality! Noticed significant performance improvement in my car.',
                images: [
                    {
                        public_id: 'review-img-1',
                        url: 'https://via.placeholder.com/200?text=Review'
                    }
                ]
            },
            {
                user: users[2]._id,
                product: products[1]._id,
                order: orders[0]._id,
                rating: 4,
                comment: 'Good synthetic oil. Engine runs smoother, great value for money.',
                images: [
                    {
                        public_id: 'review-img-2',
                        url: 'https://via.placeholder.com/200?text=Review'
                    }
                ]
            }
        ];

        const reviews = await Review.insertMany(sampleReviews);
        console.log(`✓ Created ${reviews.length} reviews`);

        console.log('\n✅ Database seeding completed successfully!');
        console.log('\nSummary:');
        console.log(`- Users: ${users.length}`);
        console.log(`- Categories: ${categories.length}`);
        console.log(`- Products: ${products.length}`);
        console.log(`- Orders: ${orders.length}`);
        console.log(`- Reviews: ${reviews.length}`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

// Run seeding
connectDatabase();
setTimeout(seedDatabase, 1000);
