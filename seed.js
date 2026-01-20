const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');
const Student = require('./src/models/Student');
const Teacher = require('./src/models/Teacher');
const Course = require('./src/models/Course');
const Batch = require('./src/models/Batch');
const Attendance = require('./src/models/Attendance');
const Assignment = require('./src/models/Assignment');
const Ticket = require('./src/models/Ticket');
const Exam = require('./src/models/Exam');
const Fee = require('./src/models/Fee');
const Subject = require('./src/models/Subject');

dotenv.config();

const seedData = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing in .env. Loaded env keys: " + Object.keys(process.env).join(', '));
        }
        console.log(`Connecting to MongoDB... URI starts with: ${process.env.MONGO_URI.substring(0, 15)}...`);
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000 // Reduce timeout to fail faster
        });
        console.log('MongoDB Connected for Seeding...');

        // Clear existing data
        await User.deleteMany({});
        await Student.deleteMany({});
        await Teacher.deleteMany({});
        await Course.deleteMany({});
        await Batch.deleteMany({});
        await Subject.deleteMany({});
        await Attendance.deleteMany({});
        await Assignment.deleteMany({});
        await Ticket.deleteMany({});
        await Exam.deleteMany({});
        await Fee.deleteMany({});

        console.log('Old Data Cleared.');

        // 1. Create Courses
        const course1 = await Course.create({
            name: 'Class 10 Science',
            description: 'Comprehensive Science syllabus coverage for Class 10 Board Exams.',
            duration: '1 Year',
            fees: 5000
        });
        const course2 = await Course.create({
            name: 'Class 12 Math',
            description: 'Advanced Mathematics for Class 12 Board preparation.',
            duration: '1 Year',
            fees: 6000
        });
        console.log('Courses Created.');

        // 1.5 Create Subjects
        const subject1 = await Subject.create({
            name: 'Mathematics',
            code: 'MATH-10',
            course: course1._id,
            teacher: null
        });
        console.log('Subjects Created.');

        // 2. Create Batches
        const batch1 = await Batch.create({
            name: 'Morning Batch A',
            course: course1._id,
            timings: 'Mon-Fri 10:00 AM',
            startDate: new Date()
        });
        const batch2 = await Batch.create({
            name: 'Evening Batch B',
            course: course2._id,
            timings: 'Mon-Fri 04:00 PM',
            startDate: new Date()
        });
        console.log('Batches Created.');

        // 3. Create Users (Teacher)
        const teacherUser = await User.create({
            name: 'John Teacher',
            email: 'teacher@tuition.com',
            role: 'teacher',
            supabaseUid: 'demo-teacher-uid' // Matches demo login
        });

        const teacherProfile = await Teacher.create({
            user: teacherUser._id,
            specialization: 'Mathematics'
        });
        console.log('Teacher Created.');

        // 4. Create Users (Student)
        const studentUser = await User.create({
            name: 'Alice Student',
            email: 'student@tuition.com',
            role: 'student',
            supabaseUid: 'demo-student-uid'
        });

        const studentProfile = await Student.create({
            user: studentUser._id,
            rollNumber: 'ST-2025-001',
            grade: 'Class 10',
            batch: batch1.name // Schema uses String
        });
        console.log('Student Created.');

        // 5. Create Attendance (Last 5 days)
        await Attendance.create({
            batch: batch1._id,
            date: new Date(Date.now() - 86400000), // Yesterday
            records: [{ student: studentProfile._id, status: 'Present' }],
            markedBy: teacherProfile._id
        });
        console.log('Attendance Records Created.');

        // 6. Create Assignments
        await Assignment.create({
            title: 'Algebra Worksheet 1',
            description: 'Solve problems 1-20 from Chapter 3',
            batch: batch1._id,
            subject: subject1._id,
            dueDate: new Date(Date.now() + 604800000), // 1 week from now
            createdBy: teacherProfile._id
        });
        console.log('Assignments Created.');

        // 7. Create Support Ticket
        await Ticket.create({
            student: studentProfile._id,
            subject: 'Missing Lecture Notes',
            message: 'I was effectively absent yesterday, can I get the notes?',
            category: 'Academic Doubt',
            status: 'Open'
        });
        console.log('Tickets Created.');

        // 8. Create Exams
        await Exam.create({
            title: 'Mid-Term Math Exam',
            batch: batch1._id,
            course: course1._id,
            subject: subject1._id,
            date: new Date(Date.now() + 1209600000), // 2 weeks from now
            totalMarks: 100,
            passingMarks: 40,
            createdBy: teacherProfile._id
        });
        console.log('Exams Created.');

        // 9. Create Fees
        await Fee.create({
            student: studentProfile._id,
            amount: 5000,
            dueDate: new Date(Date.now() + 2592000000), // 30 days
            status: 'Pending',
            course: course1._id
        });
        console.log('Fees Created.');

        console.log('Database Seeded Successfully! 🌱');
        process.exit();
    } catch (err) {
        console.error('Seeding Error:', err);
        process.exit(1);
    }
};

seedData();
