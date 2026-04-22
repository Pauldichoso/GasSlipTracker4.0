/**
 * ==========================================
 * TEMPORARY LOCAL DATABASE (In-Memory)
 * ==========================================
 * This file serves as a temporary data store.
 * Replace the DB methods with MongoDB calls
 * when you're ready to connect your database.
 * 
 * MongoDB Connection Placeholder:
 * const { MongoClient } = require('mongodb');
 * const uri = 'your_mongodb_connection_string';
 * const client = new MongoClient(uri);
 */

const DB = {
    // ============ COLLECTIONS ============
    users: [
        { _id: 1, username: 'admin', name: 'Admin User', email: 'admin@fleet.com', password: '123456', role: 'admin', createdAt: new Date() },
        { _id: 2, username: 'user', name: 'John Driver', email: 'john@fleet.com', password: '123456', role: 'user', createdAt: new Date() },
        { _id: 3, username: 'jane', name: 'Jane Driver', email: 'jane@fleet.com', password: '123456', role: 'user', createdAt: new Date() }
    ],
    
    vehicles: [
        { _id: 1, name: 'Truck #1', status: 'Available', assignedTo: null, createdAt: new Date() },
        { _id: 2, name: 'Truck #2', status: 'In Use', assignedTo: 2, createdAt: new Date() },
        { _id: 3, name: 'Van #1', status: 'Available', assignedTo: null, createdAt: new Date() }
    ],
    
    gasSlips: [
        { _id: 1, vehicleId: 1, userId: 2, amount: 45.50, liters: 32, station: 'Shell', date: '2026-04-15', createdAt: new Date() },
        { _id: 2, vehicleId: 2, userId: 3, amount: 62.00, liters: 45, station: 'Chevron', date: '2026-04-18', createdAt: new Date() }
    ],
    
    // Vehicle applications (pending approvals)
    vehicleApplications: [
        { _id: 1, vehicleId: 1, userId: 2, vehicleName: 'Truck #1', userName: 'John Driver', status: 'pending', appliedAt: new Date() }
    ],
    
    // Trash bin (rejected applications)
    trashBin: [],
    
    analytics: {
        totalFuel: 860,
        totalCost: 1240,
        monthlyData: [
            { month: 'Jan', fuel: 120, cost: 172 },
            { month: 'Feb', fuel: 190, cost: 274 },
            { month: 'Mar', fuel: 300, cost: 432 },
            { month: 'Apr', fuel: 250, cost: 360 }
        ]
    },
    
    settings: {
        notifications: true,
        darkMode: false,
        autoSync: true
    },

    // ============ USER METHODS ============
    // TODO: Replace with MongoDB - db.collection('users').find()
    getUsers: function() {
        return [...this.users];
    },

    // TODO: Replace with MongoDB - db.collection('users').findOne({ username }) or { email }
    findUserByUsername: function(username) {
        return this.users.find(u => u.username === username || u.email === username) || null;
    },

    // TODO: Replace with MongoDB - db.collection('users').findOne({ _id })
    findUserById: function(id) {
        return this.users.find(u => u._id === id) || null;
    },

    // TODO: Replace with MongoDB - db.collection('users').insertOne()
    createUser: function(userData) {
        const newUser = {
            _id: Date.now(),
            ...userData,
            createdAt: new Date()
        };
        this.users.push(newUser);
        return newUser;
    },

    // TODO: Replace with MongoDB - db.collection('users').deleteOne({ _id })
    deleteUser: function(id) {
        const index = this.users.findIndex(u => u._id === id);
        if (index > -1) {
            this.users.splice(index, 1);
            return true;
        }
        return false;
    },

    // ============ VEHICLE METHODS ============
    // TODO: Replace with MongoDB - db.collection('vehicles').find()
    getVehicles: function() {
        return [...this.vehicles];
    },

    // TODO: Replace with MongoDB - db.collection('vehicles').findOne({ _id })
    findVehicleById: function(id) {
        return this.vehicles.find(v => v._id === id) || null;
    },

    // TODO: Replace with MongoDB - db.collection('vehicles').updateOne({ _id }, { $set: ... })
    updateVehicle: function(id, updates) {
        const vehicle = this.findVehicleById(id);
        if (vehicle) {
            Object.assign(vehicle, updates);
            return vehicle;
        }
        return null;
    },

    // TODO: Replace with MongoDB - db.collection('vehicles').insertOne()
    createVehicle: function(vehicleData) {
        const newVehicle = {
            _id: Date.now(),
            status: 'Available',
            assignedTo: null,
            ...vehicleData,
            createdAt: new Date()
        };
        this.vehicles.push(newVehicle);
        return newVehicle;
    },

    // TODO: Replace with MongoDB - db.collection('vehicles').deleteOne({ _id })
    deleteVehicle: function(id) {
        const index = this.vehicles.findIndex(v => v._id === id);
        if (index > -1) {
            this.vehicles.splice(index, 1);
            return true;
        }
        return false;
    },

    // ============ GAS SLIP METHODS ============
    // TODO: Replace with MongoDB - db.collection('gasSlips').find()
    getGasSlips: function() {
        return [...this.gasSlips];
    },

    // TODO: Replace with MongoDB - db.collection('gasSlips').find({ vehicleId })
    getGasSlipsByVehicle: function(vehicleId) {
        return this.gasSlips.filter(gs => gs.vehicleId === vehicleId);
    },

    // TODO: Replace with MongoDB - db.collection('gasSlips').insertOne()
    createGasSlip: function(slipData) {
        const newSlip = {
            _id: Date.now(),
            ...slipData,
            createdAt: new Date()
        };
        this.gasSlips.push(newSlip);
        return newSlip;
    },

    // ============ VEHICLE APPLICATION METHODS ============
    // TODO: Replace with MongoDB - db.collection('vehicleApplications').find()
    getApplications: function() {
        return [...this.vehicleApplications];
    },

    // TODO: Replace with MongoDB - db.collection('vehicleApplications').find({ status: 'pending' })
    getPendingApplications: function() {
        return this.vehicleApplications.filter(a => a.status === 'pending');
    },

    // TODO: Replace with MongoDB - db.collection('vehicleApplications').insertOne()
    createApplication: function(appData) {
        const newApp = {
            _id: Date.now(),
            status: 'pending',
            appliedAt: new Date(),
            ...appData
        };
        this.vehicleApplications.push(newApp);
        return newApp;
    },

    // TODO: Replace with MongoDB - db.collection('vehicleApplications').updateOne()
    updateApplicationStatus: function(id, status) {
        const app = this.vehicleApplications.find(a => a._id === id);
        if (app) {
            app.status = status;
            app.processedAt = new Date();
            return app;
        }
        return null;
    },

    // TODO: Replace with MongoDB - db.collection('vehicleApplications').deleteOne()
    deleteApplication: function(id) {
        const index = this.vehicleApplications.findIndex(a => a._id === id);
        if (index > -1) {
            const app = this.vehicleApplications[index];
            this.vehicleApplications.splice(index, 1);
            return app;
        }
        return null;
    },

    // ============ TRASH BIN METHODS ============
    // TODO: Replace with MongoDB - db.collection('trashBin').find()
    getTrashBin: function() {
        return [...this.trashBin];
    },

    // TODO: Replace with MongoDB - db.collection('trashBin').insertOne()
    addToTrashBin: function(application) {
        const trashItem = {
            ...application,
            deletedAt: new Date()
        };
        this.trashBin.push(trashItem);
        return trashItem;
    },

    // TODO: Replace with MongoDB - db.collection('trashBin').deleteOne()
    restoreFromTrash: function(id) {
        const index = this.trashBin.findIndex(t => t._id === id);
        if (index > -1) {
            this.trashBin.splice(index, 1);
            return true;
        }
        return false;
    },

    // TODO: Replace with MongoDB - db.collection('trashBin').deleteMany()
    emptyTrashBin: function() {
        this.trashBin = [];
        return true;
    },

    // ============ ANALYTICS METHODS ============
    // TODO: Replace with MongoDB - Aggregation pipeline
    getAnalytics: function() {
        return { ...this.analytics };
    },

    // TODO: Replace with MongoDB - db.collection('analytics').updateOne()
    updateAnalytics: function(updates) {
        Object.assign(this.analytics, updates);
        return this.analytics;
    },

    // ============ SETTINGS METHODS ============
    // TODO: Replace with MongoDB - db.collection('settings').findOne()
    getSettings: function() {
        return { ...this.settings };
    },

    // TODO: Replace with MongoDB - db.collection('settings').updateOne()
    updateSettings: function(updates) {
        Object.assign(this.settings, updates);
        return this.settings;
    }
};

/* ==========================================
 * MONGODB INTEGRATION GUIDE (Future Use)
 * ==========================================
 * 
 * When ready to connect MongoDB:
 * 
 * 1. Install MongoDB driver:
 *    npm install mongodb
 * 
 * 2. Create db.js with connection:
 *    const { MongoClient } = require('mongodb');
 *    const uri = process.env.MONGODB_URI;
 *    const client = new MongoClient(uri);
 * 
 * 3. Replace DB methods above:
 *    - Use client.db('fleetsystem').collection('users')
 *    - Use async/await for all operations
 * 
 * Example:
 *    async function getUsers() {
 *        await client.connect();
 *        return await client.db('fleetsystem').collection('users').find().toArray();
 *    }
 */

module.exports = DB;