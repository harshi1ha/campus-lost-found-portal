import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './models/User.js';
import { Item } from './models/Item.js';
import { Contact } from './models/Contact.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Item.deleteMany({});
    await Contact.deleteMany({});
    console.log('Cleared existing data');

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@campus.edu',
      password: 'Admin@123456',
      role: 'admin',
      isActive: true
    });
    console.log('Created admin user');

    const users = await User.create([
      { name: 'Alice Johnson', email: 'alice@campus.edu', password: 'Student@123', studentId: '20240001', role: 'user' },
      { name: 'Bob Smith', email: 'bob@campus.edu', password: 'Student@123', studentId: '20240002', role: 'user' },
      { name: 'Carol White', email: 'carol@campus.edu', password: 'Student@123', studentId: '20240003', role: 'user' }
    ]);
    console.log('Created regular users');

    const items = await Item.create([
      {
        title: 'Lost MacBook Pro 13-inch',
        description: 'Lost my MacBook Pro in the library on the 2nd floor. It has a blue sticker on the lid. Please contact if found!',
        category: 'electronics', type: 'lost', location: 'Library 2nd Floor',
        date: new Date('2024-01-15'), contactInfo: 'Room 304, Dorm Building B',
        postedBy: users[0]._id, status: 'active', isApproved: true
      },
      {
        title: 'Found: Set of Keys with Blue Keychain',
        description: 'Found a set of keys near the Student Center entrance. There are 3 keys and a blue keychain with a university logo.',
        category: 'keys', type: 'found', location: 'Student Center Entrance',
        date: new Date('2024-01-16'), contactInfo: 'Turned in at Student Center Front Desk',
        postedBy: users[1]._id, status: 'active', isApproved: true
      },
      {
        title: 'Lost: Black Leather Wallet',
        description: 'Lost my wallet in the cafeteria during lunch. Contains student ID, driver license, and some cash.',
        category: 'wallet', type: 'lost', location: 'Main Cafeteria',
        date: new Date('2024-01-14'), contactInfo: 'Call: 555-0123',
        postedBy: users[2]._id, status: 'active', isApproved: true
      },
      {
        title: 'Found: Scientific Calculator (TI-84)',
        description: 'Found a TI-84 calculator in Lecture Hall 3 after the Physics class. Name written inside: "Property of..."',
        category: 'electronics', type: 'found', location: 'Lecture Hall 3',
        date: new Date('2024-01-17'), contactInfo: 'Professor Office Hours: Mon/Wed 2-4pm',
        postedBy: users[0]._id, status: 'active', isApproved: true
      },
      {
        title: 'Lost: Prescription Glasses in Brown Case',
        description: 'Lost my prescription glasses in a brown leather case. Left them in the Science Building study area.',
        category: 'other', type: 'lost', location: 'Science Building Study Area',
        date: new Date('2024-01-13'), contactInfo: 'Email: alice@campus.edu',
        postedBy: users[0]._id, status: 'active', isApproved: true
      },
      {
        title: 'Found: Gold Necklace with Heart Pendant',
        description: 'Found a beautiful gold necklace with a small heart pendant near the fountain. Looks valuable.',
        category: 'jewelry', type: 'found', location: 'Campus Fountain',
        date: new Date('2024-01-18'), contactInfo: 'Security Office - Room 101',
        postedBy: users[1]._id, status: 'active', isApproved: true
      }
    ]);
    console.log('Created sample items');

    await Contact.create([
      { item: items[1]._id, sender: users[0]._id, receiver: users[1]._id, message: 'Hi! I think those might be my keys. Can you describe the blue keychain?', status: 'pending' },
      { item: items[2]._id, sender: users[1]._id, receiver: users[2]._id, message: 'I might have seen a wallet near the cafeteria entrance. When did you lose it?', status: 'accepted' }
    ]);
    console.log('Created sample contacts');

    console.log('\n========================================');
    console.log('Database seeded successfully!');
    console.log('========================================');
    console.log('\nDemo Accounts:');
    console.log('  Admin: admin@campus.edu / Admin@123456');
    console.log('  User:  alice@campus.edu / Student@123');
    console.log('  User:  bob@campus.edu / Student@123');
    console.log('  User:  carol@campus.edu / Student@123');
    console.log(`\nTotal seeded: Users: ${await User.countDocuments()}, Items: ${await Item.countDocuments()}, Contacts: ${await Contact.countDocuments()}`);

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();