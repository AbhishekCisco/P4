// Repeat-safe sample data for the MongoDB learning lab.
// Connect to a dedicated local database before running this file.

db.employees.createIndex({ emp_id: 1 }, { unique: true });

db.employees.bulkWrite([
    {
        updateOne: {
            filter: { emp_id: 101 },
            update: {
                $setOnInsert: {
                    emp_id: 101,
                    name: "Rahul",
                    salary: 75000,
                    department: "IT",
                    age: 28,
                    city: "Bangalore",
                    skills: ["Java", "Python"],
                    status: "Active"
                }
            },
            upsert: true
        }
    },
    {
        updateOne: {
            filter: { emp_id: 102 },
            update: {
                $setOnInsert: {
                    emp_id: 102,
                    name: "Amit",
                    salary: 60000,
                    department: "HR",
                    age: 25,
                    city: "Mumbai",
                    skills: ["Communication", "Recruitment"],
                    status: "Active"
                }
            },
            upsert: true
        }
    },
    {
        updateOne: {
            filter: { emp_id: 103 },
            update: {
                $setOnInsert: {
                    emp_id: 103,
                    name: "Priya",
                    salary: 90000,
                    department: "IT",
                    age: 30,
                    city: "Bangalore",
                    skills: ["Python", "React"],
                    status: "Active"
                }
            },
            upsert: true
        }
    },
    {
        updateOne: {
            filter: { emp_id: 104 },
            update: {
                $setOnInsert: {
                    emp_id: 104,
                    name: "Neha",
                    salary: 55000,
                    department: "Finance",
                    age: 24,
                    city: "Delhi",
                    skills: ["Excel", "SQL"],
                    status: "Inactive"
                }
            },
            upsert: true
        }
    },
    {
        updateOne: {
            filter: { emp_id: 105 },
            update: {
                $setOnInsert: {
                    emp_id: 105,
                    name: "Ravi",
                    salary: 110000,
                    department: "IT",
                    age: 35,
                    city: "Hyderabad",
                    skills: ["Java", "AWS", "Docker"],
                    status: "Active"
                }
            },
            upsert: true
        }
    },
    {
        updateOne: {
            filter: { emp_id: 106 },
            update: {
                $setOnInsert: {
                    emp_id: 106,
                    name: "Karan",
                    salary: 45000,
                    department: "Sales",
                    age: 23,
                    city: "Pune",
                    skills: ["Marketing"],
                    status: "Inactive"
                }
            },
            upsert: true
        }
    }
]);

print("Seeded employees: " + db.employees.countDocuments({}));