import { NextResponse } from "next/server";
import { pool } from "@/db";

const DDL = `
CREATE TABLE IF NOT EXISTS departments (dept_id SERIAL PRIMARY KEY, dept_name TEXT NOT NULL UNIQUE, location TEXT);
CREATE TABLE IF NOT EXISTS employees (emp_id SERIAL PRIMARY KEY, first_name TEXT NOT NULL, last_name TEXT NOT NULL, dept_id INT REFERENCES departments(dept_id), manager_id INT REFERENCES employees(emp_id), hire_date DATE, email TEXT);
CREATE TABLE IF NOT EXISTS salaries (emp_id INT PRIMARY KEY REFERENCES employees(emp_id), salary NUMERIC(12,2) NOT NULL, effective_date DATE);
CREATE TABLE IF NOT EXISTS projects (project_id SERIAL PRIMARY KEY, project_name TEXT NOT NULL, client TEXT);
CREATE TABLE IF NOT EXISTS employee_projects (emp_id INT REFERENCES employees(emp_id), project_id INT REFERENCES projects(project_id), role TEXT, PRIMARY KEY (emp_id, project_id));
CREATE TABLE IF NOT EXISTS categories (category_id SERIAL PRIMARY KEY, category_name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS customers (customer_id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS products (product_id SERIAL PRIMARY KEY, name TEXT NOT NULL, price NUMERIC(10,2), category_id INT REFERENCES categories(category_id));
CREATE TABLE IF NOT EXISTS orders (order_id SERIAL PRIMARY KEY, customer_id INT REFERENCES customers(customer_id), order_date DATE NOT NULL, total_amount NUMERIC(12,2));
CREATE TABLE IF NOT EXISTS order_items (order_id INT REFERENCES orders(order_id), product_id INT REFERENCES products(product_id), quantity INT NOT NULL, unit_price NUMERIC(10,2) NOT NULL, PRIMARY KEY (order_id, product_id));
CREATE TABLE IF NOT EXISTS payments (payment_id SERIAL PRIMARY KEY, order_id INT REFERENCES orders(order_id), amount NUMERIC(12,2), method TEXT, paid_date DATE);
CREATE TABLE IF NOT EXISTS branches (branch_id SERIAL PRIMARY KEY, branch_name TEXT NOT NULL, city TEXT);
CREATE TABLE IF NOT EXISTS accounts (account_id SERIAL PRIMARY KEY, customer_id INT REFERENCES customers(customer_id), branch_id INT REFERENCES branches(branch_id), account_type TEXT, balance NUMERIC(14,2), opened_date DATE);
CREATE TABLE IF NOT EXISTS transactions (txn_id SERIAL PRIMARY KEY, account_id INT REFERENCES accounts(account_id), txn_date DATE NOT NULL, amount NUMERIC(12,2), txn_type TEXT);
CREATE TABLE IF NOT EXISTS loans (loan_id SERIAL PRIMARY KEY, branch_id INT REFERENCES branches(branch_id), amount NUMERIC(14,2), status TEXT, issued_date DATE);
CREATE TABLE IF NOT EXISTS teachers (teacher_id SERIAL PRIMARY KEY, name TEXT NOT NULL, department TEXT);
CREATE TABLE IF NOT EXISTS students (student_id SERIAL PRIMARY KEY, name TEXT NOT NULL, department TEXT);
CREATE TABLE IF NOT EXISTS courses (course_id SERIAL PRIMARY KEY, course_name TEXT NOT NULL, teacher_id INT REFERENCES teachers(teacher_id));
CREATE TABLE IF NOT EXISTS enrollments (student_id INT REFERENCES students(student_id), course_id INT REFERENCES courses(course_id), PRIMARY KEY (student_id, course_id));
CREATE TABLE IF NOT EXISTS marks (student_id INT REFERENCES students(student_id), course_id INT REFERENCES courses(course_id), marks_obtained NUMERIC(5,2), PRIMARY KEY (student_id, course_id));
`;

const SEED = `
INSERT INTO departments (dept_id, dept_name, location) VALUES (1,'Engineering','Bengaluru'),(2,'HR','Mumbai'),(3,'Sales','Delhi'),(4,'Finance','Chennai'),(5,'Support','Pune') ON CONFLICT DO NOTHING;
INSERT INTO employees (emp_id, first_name, last_name, dept_id, manager_id, hire_date, email) VALUES
(1,'Asha','Rao',1,NULL,'2019-01-15','asha.rao@company.com'),
(2,'Vikram','Shah',1,1,'2020-03-02','vikram.shah@company.com'),
(3,'Meera','Iyer',2,NULL,'2018-06-10','meera.iyer@company.com'),
(4,'Ravi','Kumar',1,1,'2021-07-19','ravi.kumar@company.com'),
(5,'Priya','Nair',3,NULL,'2019-11-05','priya.nair@company.com'),
(6,'Arjun','Mehta',3,5,'2022-02-14','arjun.mehta@company.com'),
(7,'Sneha','Patel',4,NULL,'2020-09-01','sneha.patel@company.com'),
(8,'Kiran','Reddy',4,7,'2021-04-22','kiran.reddy@company.com'),
(9,'Divya','Menon',1,2,'2022-08-08','divya.menon@company.com'),
(10,'Rahul','Verma',5,NULL,'2023-01-30','rahul.verma@company.com'),
(11,'Anita','Desai',5,10,'2023-05-11','anita.desai@company.com'),
(12,'Manoj','Gupta',2,3,'2021-10-17','manoj.gupta@company.com')
ON CONFLICT DO NOTHING;
INSERT INTO salaries (emp_id, salary, effective_date) VALUES
(1,120000,'2024-04-01'),(2,95000,'2024-04-01'),(3,85000,'2024-04-01'),(4,95000,'2024-04-01'),
(5,78000,'2024-04-01'),(6,62000,'2024-04-01'),(7,88000,'2024-04-01'),(8,71000,'2024-04-01'),
(9,68000,'2024-04-01'),(10,55000,'2024-04-01'),(11,48000,'2024-04-01'),(12,59000,'2024-04-01')
ON CONFLICT DO NOTHING;
INSERT INTO projects (project_id, project_name, client) VALUES (1,'Payment Gateway','FinCorp'),(2,'HR Portal','Internal'),(3,'CRM Suite','RetailCo') ON CONFLICT DO NOTHING;
INSERT INTO employee_projects (emp_id, project_id, role) VALUES (1,1,'Lead'),(2,1,'Developer'),(4,1,'Developer'),(9,2,'Developer'),(3,2,'Manager'),(5,3,'Lead'),(6,3,'Developer') ON CONFLICT DO NOTHING;
INSERT INTO categories (category_id, category_name) VALUES (1,'Electronics'),(2,'Books'),(3,'Clothing') ON CONFLICT DO NOTHING;
INSERT INTO customers (customer_id, name, email) VALUES (1,'Nikhil','nikhil@mail.com'),(2,'Farah','farah@mail.com'),(3,'Omar','omar@mail.com'),(4,'Tara','tara@mail.com'),(5,'Dev','dev@mail.com'),(6,'Lena','lena@mail.com'),(7,'Dup','dup@mail.com'),(8,'Dup2','dup@mail.com') ON CONFLICT DO NOTHING;
INSERT INTO products (product_id, name, price, category_id) VALUES (1,'Laptop',75000,1),(2,'Mouse',1500,1),(3,'Novel',499,2),(4,'T-Shirt',999,3),(5,'Keyboard',4500,1) ON CONFLICT DO NOTHING;
INSERT INTO orders (order_id, customer_id, order_date, total_amount) VALUES
(1,1,'2024-01-10',76500),(2,2,'2024-01-15',1998),(3,4,'2024-02-05',4500),(4,1,'2024-02-20',499),(5,2,'2024-03-01',999),(6,4,'2024-03-12',75000),(7,1,'2024-03-18',1500),(8,5,'2024-04-02',1998)
ON CONFLICT DO NOTHING;
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1,1,1,75000),(1,2,1,1500),(2,4,2,999),(3,5,1,4500),(4,3,1,499),(5,4,1,999),(6,1,1,75000),(7,2,1,1500),(8,4,2,999)
ON CONFLICT DO NOTHING;
INSERT INTO payments (payment_id, order_id, amount, method, paid_date) VALUES (1,1,76500,'Card','2024-01-10'),(2,2,1998,'UPI','2024-01-15'),(3,3,4500,'Card','2024-02-05') ON CONFLICT DO NOTHING;
INSERT INTO branches (branch_id, branch_name, city) VALUES (1,'MG Road','Bengaluru'),(2,'Andheri','Mumbai'),(3,'Connaught Place','Delhi') ON CONFLICT DO NOTHING;
INSERT INTO accounts (account_id, customer_id, branch_id, account_type, balance, opened_date) VALUES
(1,1,1,'Savings',250000,'2020-01-01'),(2,2,2,'Savings',180000,'2020-02-01'),(3,3,1,'Current',500000,'2019-05-01'),(4,4,3,'Savings',95000,'2021-03-01'),(5,5,2,'Savings',320000,'2021-06-01'),(6,6,1,'Savings',75000,'2022-01-01'),(7,7,3,'Current',410000,'2022-04-01')
ON CONFLICT DO NOTHING;
INSERT INTO transactions (txn_id, account_id, txn_date, amount, txn_type) VALUES
(1,7,'2024-01-01',5000,'Credit'),(2,7,'2024-01-02',3000,'Debit'),(3,7,'2024-01-03',7000,'Credit'),
(4,1,'2024-01-05',2000,'Debit'),(5,1,'2024-01-06',2500,'Credit'),(6,2,'2024-02-01',1000,'Debit'),
(7,3,'2024-02-10',9000,'Credit'),(8,3,'2024-02-11',4000,'Debit'),(9,3,'2024-02-12',6000,'Credit'),(10,5,'2024-03-01',1500,'Debit')
ON CONFLICT DO NOTHING;
INSERT INTO loans (loan_id, branch_id, amount, status, issued_date) VALUES
(1,1,1500000,'Active','2023-01-01'),(2,1,1200000,'Active','2023-02-01'),(3,2,800000,'Closed','2023-03-01'),(4,3,2000000,'Active','2023-04-01'),(5,2,500000,'Active','2023-05-01')
ON CONFLICT DO NOTHING;
INSERT INTO teachers (teacher_id, name, department) VALUES (1,'Dr. Sen','CS'),(2,'Prof. Rao','Math'),(3,'Ms. Khan','Physics') ON CONFLICT DO NOTHING;
INSERT INTO students (student_id, name, department) VALUES (1,'Aarav','CS'),(2,'Bhavna','CS'),(3,'Chetan','Math'),(4,'Disha','CS'),(5,'Eshan','Physics'),(6,'Farhan','Math') ON CONFLICT DO NOTHING;
INSERT INTO courses (course_id, course_name, teacher_id) VALUES (1,'DBMS',1),(2,'Operating Systems',1),(3,'Calculus',2),(4,'Mechanics',3) ON CONFLICT DO NOTHING;
INSERT INTO enrollments (student_id, course_id) VALUES (1,1),(1,2),(2,1),(2,3),(3,3),(4,1),(4,2),(6,3) ON CONFLICT DO NOTHING;
INSERT INTO marks (student_id, course_id, marks_obtained) VALUES (1,1,92),(1,2,85),(2,1,78),(2,3,88),(3,3,65),(4,1,95),(4,2,90),(6,3,72) ON CONFLICT DO NOTHING;
`;

export async function POST() {
  const client = await pool.connect();
  try {
    await client.query(DDL);
    await client.query(SEED);
    const tables = ["employees","departments","salaries","customers","products","orders","order_items","accounts","transactions","loans","students","courses","marks"];
    const counts: Record<string, number> = {};
    for (const t of tables) {
      const r = await client.query(`SELECT COUNT(*)::int AS c FROM ${t}`);
      counts[t] = r.rows[0].c;
    }
    return NextResponse.json({ ok: true, counts });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String((e as Error).message).slice(0, 1000) }, { status: 500 });
  } finally {
    client.release();
  }
}
