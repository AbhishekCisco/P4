# MongoDB Learning: Documents, CRUD, and Aggregation

This hands-on lab introduces MongoDB using an employee collection. It covers the document model, `mongosh`, CRUD operations, query and update operators, embedded documents, and the aggregation framework.

## Learning objectives

After completing the lab, you should be able to:

- Explain how MongoDB databases, collections, documents, and fields compare with relational database terminology.
- Connect to a local MongoDB deployment with `mongosh` and use a dedicated learning database.
- Insert, find, update, replace, and delete documents.
- Filter, project, sort, paginate, and count query results.
- Work with arrays and embedded documents using dot notation.
- Group and summarize documents with an aggregation pipeline.
- Recognize the effects of destructive collection and database operations.

## Requirements and setup

Install MongoDB Community Server and MongoDB Shell (`mongosh`) for your operating system. Compass is an optional graphical client; its embedded shell can run the same commands. Follow the [MongoDB installation documentation](https://www.mongodb.com/docs/manual/installation/) and [mongosh installation instructions](https://www.mongodb.com/docs/mongodb-shell/install/).

Start the local MongoDB service using the instructions for your operating system, then connect to a dedicated lab database:

```bash
mongosh "mongodb://127.0.0.1:27017/company_db"
```

MongoDB creates `company_db` when data or a collection is first written. In the shell, inspect the connection and database:

```javascript
db
show dbs
db.createCollection("employees")
show collections
```

`show dbs` lists databases that already contain data. The explicit `createCollection` command is optional because inserts and index creation can create the collection automatically.

### Load the sample employees

From the repository root, run:

```bash
mongosh "mongodb://127.0.0.1:27017/company_db" --file MongoDB_Learning/seed.js
```

The seed script creates a unique index on `emp_id` and inserts six sample employees only when those IDs are not already present. It is safe to run again: existing documents are left unchanged. Use this isolated learning database, not a database containing data you need.

The six records have IDs 101-106. They include salary, department, age, city, a skills array, and status. MongoDB also assigns each document a unique `_id` (usually an `ObjectId`) when one is not supplied.

## 1. MongoDB concepts

MongoDB is a NoSQL, document-oriented database. It stores BSON (Binary JSON) documents in collections. Documents in a collection can have different fields, although applications can also enforce validation rules. Flexible schema does not mean that data design and consistency no longer matter.

| Relational database term | MongoDB term |
|---|---|
| Database | Database |
| Table | Collection |
| Row | Document |
| Column | Field |
| Primary key | `_id` field |
| SQL join | Often modeled with embedding or the `$lookup` stage |
| Fixed schema | Flexible document structure (validation is available) |
| SQL client such as MySQL Workbench | MongoDB Compass |
| SQL | MongoDB Query Language (MQL) |

A typical local deployment uses `mongod` as the database server and a client such as `mongosh`, Compass, or an application driver. Production deployments may use replica sets for redundancy and sharding for horizontal distribution; those topics are outside this local CRUD lab.

## 2. CRUD overview

| Operation | MongoDB methods | SQL counterpart |
|---|---|---|
| Create | `insertOne()`, `insertMany()` | `INSERT` |
| Read | `find()`, `findOne()` | `SELECT` |
| Update | `updateOne()`, `updateMany()`, `replaceOne()` | `UPDATE` |
| Delete | `deleteOne()`, `deleteMany()` | `DELETE` |

The examples use the `employees` collection in the `company_db` database.

## 3. Create documents

Insert one document:

```javascript
db.employees.insertOne({
    emp_id: 107,
    name: "Anjali",
    salary: 65000,
    department: "HR",
    age: 27,
    city: "Pune",
    skills: ["Communication", "Excel"],
    status: "Active"
})
```

Insert multiple documents in one operation:

```javascript
db.employees.insertMany([
    {
        emp_id: 108,
        name: "Sneha",
        salary: 80000,
        department: "IT",
        age: 29,
        city: "Bangalore",
        skills: ["Python", "FastAPI", "MongoDB"],
        status: "Active"
    },
    {
        emp_id: 109,
        name: "Vijay",
        salary: 68000,
        department: "Finance",
        age: 31,
        city: "Delhi",
        skills: ["Excel", "SQL"],
        status: "Active"
    }
])
```

These are one-time insert examples; rerunning them will fail on the unique `emp_id` index. MongoDB creates `_id` automatically if it is omitted. `_id` is the primary identifier and is unique within its collection. The unique `emp_id` index in `seed.js` is an additional constraint; MongoDB does not make arbitrary fields unique automatically.

## 4. Read and filter documents

Retrieve every employee, or one matching employee:

```javascript
db.employees.find()
db.employees.findOne({ emp_id: 101 })
```

Find IT employees and return only their names and salaries. `_id` is included by default unless explicitly excluded:

```javascript
db.employees.find(
    { department: "IT" },
    { name: 1, salary: 1, _id: 0 }
)
```

### Comparison operators

| Operator | Meaning | SQL equivalent |
|---|---|---|
| `$eq` | Equal | `=` |
| `$ne` | Not equal | `!=` |
| `$gt` | Greater than | `>` |
| `$gte` | Greater than or equal | `>=` |
| `$lt` | Less than | `<` |
| `$lte` | Less than or equal | `<=` |
| `$in` | Matches any listed value | `IN` |
| `$nin` | Matches none of the listed values | `NOT IN` |

```javascript
db.employees.find({ salary: { $gt: 70000 } })
db.employees.find({ salary: { $lt: 60000 } })
db.employees.find({ salary: { $gte: 60000, $lte: 100000 } })
db.employees.find({ department: { $in: ["IT", "HR"] } })
```

Multiple field conditions in one filter are combined with an implicit AND. Use `$and`, `$or`, `$nor`, and field-level `$not` when the query needs explicit logical behavior:

```javascript
db.employees.find({
    department: "IT",
    salary: { $gt: 80000 }
})

db.employees.find({
    $or: [
        { department: "HR" },
        { salary: { $gt: 100000 } }
    ]
})
```

### Sort, limit, and paginate

Use `1` for ascending and `-1` for descending order. Add a tie-break field for stable results when values can be equal:

```javascript
db.employees.find().sort({ salary: -1, emp_id: 1 })

db.employees.find(
    {},
    { name: 1, salary: 1, _id: 0 }
).sort({ salary: -1, emp_id: 1 }).limit(3)

db.employees.find().sort({ emp_id: 1 }).skip(0).limit(3)
db.employees.find().sort({ emp_id: 1 }).skip(3).limit(3)
```

For large or frequently changing datasets, range-based pagination is often preferable to large `skip()` values.

### Counts, distinct values, and regular expressions

```javascript
db.employees.countDocuments({})
db.employees.countDocuments({ department: "IT" })
db.employees.distinct("department")

db.employees.find({ name: { $regex: "^R" } })
db.employees.find({ name: { $regex: "ra", $options: "i" } })
```

Regular expressions can be expensive on large collections. Prefer appropriately indexed exact or prefix searches when performance matters.

### Query arrays

Array equality matches documents whose array contains the value. `$all` requires all listed values, while `$size` matches arrays with exactly the specified number of elements:

```javascript
db.employees.find({ skills: "Python" })
db.employees.find({ skills: { $all: ["Java", "AWS"] } })
db.employees.find({ skills: { $size: 2 } })
```

## 5. Update documents

`updateOne()` changes the first matching document; `updateMany()` changes all matching documents. Update operators modify selected fields and preserve unrelated fields.

Set a single value or several fields:

```javascript
db.employees.updateOne(
    { emp_id: 101 },
    { $set: { salary: 85000 } }
)

db.employees.updateOne(
    { emp_id: 102 },
    { $set: { salary: 70000, city: "Pune", department: "IT" } }
)

db.employees.updateMany(
    { department: "IT" },
    { $set: { status: "Active" } }
)
```

Common update operators:

| Operator | Purpose |
|---|---|
| `$set` | Set a value or add a field |
| `$unset` | Remove a field |
| `$inc` | Add to a numeric value (use a negative value to subtract) |
| `$mul` | Multiply a numeric value |
| `$rename` | Rename a field |
| `$push` | Append a value to an array |
| `$pull` | Remove matching values from an array |
| `$addToSet` | Add an array value only if it is not already present |
| `$currentDate` | Set a field to the current date or timestamp |

Examples:

```javascript
db.employees.updateMany(
    { department: "IT" },
    { $inc: { salary: 5000 } }
)

db.employees.updateOne(
    { emp_id: 101 },
    { $set: { email: "rahul@example.com" } }
)

db.employees.updateOne(
    { emp_id: 101 },
    { $unset: { email: "" } }
)

db.employees.updateMany({}, { $rename: { city: "location" } })

db.employees.updateOne(
    { emp_id: 101 },
    { $push: { skills: "Docker" } }
)

db.employees.updateOne(
    { emp_id: 101 },
    { $pull: { skills: "Python" } }
)

db.employees.updateOne(
    { emp_id: 101 },
    { $addToSet: { skills: "Java" } }
)
```

These examples mutate the lab data. For example, renaming `city` changes the field used by later examples; apply each operation deliberately and reset only a disposable lab database if you need the original state.

### Upsert and replacement

An upsert updates a matching document or inserts one when there is no match:

```javascript
db.employees.updateOne(
    { emp_id: 110 },
    {
        $set: {
            name: "Anjali",
            salary: 65000,
            department: "HR",
            status: "Active"
        }
    },
    { upsert: true }
)
```

`replaceOne()` replaces the matching document's fields instead of applying selected update operators. Fields absent from the replacement are removed; the existing `_id` is retained:

```javascript
db.employees.replaceOne(
    { emp_id: 110 },
    {
        emp_id: 110,
        name: "Anjali Sharma",
        salary: 80000,
        department: "Finance",
        status: "Active"
    }
)
```

Use `updateOne()` for partial changes and `replaceOne()` only when replacing the whole document is intended.

## 6. Delete documents carefully

Inspect the matching documents before deleting them:

```javascript
db.employees.find({ emp_id: 106 })
db.employees.find({ status: "Inactive" })
```

Then, when working only in the disposable lab database, examples include:

```javascript
db.employees.deleteOne({ emp_id: 106 })
db.employees.deleteMany({ status: "Inactive" })
db.employees.deleteMany({ salary: { $lt: 60000 } })
```

The following operations remove progressively larger amounts of data. Do not run them unless you intend to remove the lab data:

```javascript
db.employees.deleteMany({}) // Removes all documents; collection and indexes remain.
db.employees.drop()         // Removes the collection and its indexes.
db.dropDatabase()           // Removes the current database.
```

| Operation | Documents | Collection | Database |
|---|---|---|---|
| `deleteMany({})` | Removed | Retained | Retained |
| `drop()` | Removed | Removed | Not explicitly dropped |
| `dropDatabase()` | Removed | Removed | Removed |

## 7. Embedded documents

Documents can contain nested documents and arrays. Embedding is useful when related data is commonly read and updated together; it is not a universal replacement for references.

Insert an employee with an embedded address (run this insert only once):

```javascript
db.employees.insertOne({
    emp_id: 111,
    name: "Sneha",
    salary: 80000,
    department: "IT",
    address: {
        street: "MG Road",
        city: "Bangalore",
        state: "Karnataka",
        pincode: 560001
    },
    skills: ["Python", "FastAPI", "MongoDB"]
})
```

Dot notation reads or updates a nested field without replacing the full address:

```javascript
db.employees.find({ "address.city": "Bangalore" })

db.employees.updateOne(
    { emp_id: 111 },
    {
        $set: {
            "address.city": "Hyderabad",
            "address.state": "Telangana",
            "address.pincode": 500001
        }
    }
)
```

## 8. Aggregation framework

An aggregation pipeline passes documents through ordered stages for filtering, grouping, sorting, projecting, and transforming data. Common stage counterparts are approximate; MongoDB and SQL have different data models and semantics.

| MongoDB stage | Rough SQL counterpart |
|---|---|
| `$match` | `WHERE` |
| `$group` | `GROUP BY` and aggregate functions |
| `$sort` | `ORDER BY` |
| `$project` | Selecting or transforming columns |
| `$limit` | `LIMIT` |
| `$skip` | `OFFSET` |
| `$lookup` | Join-like operation |
| `$unwind` | Expanding array elements into rows |

Calculate employee count and salary statistics by department:

```javascript
db.employees.aggregate([
    {
        $group: {
            _id: "$department",
            employee_count: { $sum: 1 },
            total_salary: { $sum: "$salary" },
            average_salary: { $avg: "$salary" },
            maximum_salary: { $max: "$salary" },
            minimum_salary: { $min: "$salary" }
        }
    },
    { $sort: { _id: 1 } }
])
```

On the original six seeded documents, IT has 3 employees and total salary 275000 (average 91666.67); HR, Finance, and Sales each have 1 employee. Results change after the update and insert examples, so run the aggregation before modifying the sample data to compare those values.

## 9. Practice checklist

1. List all employees and find one by `emp_id`.
2. Find employees in IT or HR earning at least 60000; return only name and salary.
3. Sort by salary and retrieve the three highest-paid employees.
4. Find employees with Python in their skills array.
5. Add a field to one employee and increment salaries for one department.
6. Group employees by department and compare counts and average salaries.
7. Before a delete, run the matching `find()` query and confirm the result set.

## Related material

For SQL, normalization, MySQL, SQLAlchemy, Alembic, and a broader database/API learning path, see the repository's [DATABASE_AND_API_LEARNING_GUIDE.md](../DATABASE_AND_API_LEARNING_GUIDE.md). The [SQL_Database_Learning](../SQL_Database_Learning/) folder contains its standalone MySQL exercises.