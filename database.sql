CREATE DATABASE IF NOT EXISTS edu_platform;
USE edu_platform;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role ENUM('super_admin','admin','faculty','student') NOT NULL,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  mobile VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  fees DECIMAL(10,2) NOT NULL,
  duration_months INT NOT NULL
);

CREATE TABLE faculty (
  user_id INT PRIMARY KEY,
  skills TEXT,
  students_completed INT DEFAULT 0,
  tasks_completed INT DEFAULT 0,
  students_placed INT DEFAULT 0,
  attendance_in TIME,
  attendance_out TIME,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE batches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  timing VARCHAR(50),
  type VARCHAR(50),
  course_id INT,
  faculty_id INT,
  capacity INT DEFAULT 10,
  start_date DATE,
  end_date DATE,
  status ENUM('active','progress','extended') DEFAULT 'active',
  remarks TEXT,
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (faculty_id) REFERENCES users(id)
);

CREATE TABLE students (
  user_id INT PRIMARY KEY,
  course_id INT,
  start_date DATE,
  end_date DATE,
  batch_id INT,
  attendance_percentage DECIMAL(5,2) DEFAULT 0,
  fees_compliance ENUM('compliant','overdue','partial') DEFAULT 'compliant',
  assessment_marks DECIMAL(5,2) DEFAULT 0,
  faculty_feedback TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (batch_id) REFERENCES batches(id)
);

CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  type ENUM('full','emi') NOT NULL,
  mode VARCHAR(50),
  amount DECIMAL(10,2) NOT NULL,
  due_date DATE,
  paid_date DATE,
  status ENUM('paid','pending','overdue') DEFAULT 'pending',
  transaction_id VARCHAR(100),
  remarks TEXT,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  batch_id INT,
  date DATE NOT NULL,
  status ENUM('present','absent') NOT NULL,
  hours_completed DECIMAL(4,2) DEFAULT 0,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (batch_id) REFERENCES batches(id)
);

CREATE TABLE daily_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  batch_id INT NOT NULL,
  date DATE NOT NULL,
  day_number INT,
  topics TEXT,
  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE
);

CREATE TABLE assessments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  date DATE NOT NULL,
  marks DECIMAL(5,2),
  feedback TEXT,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  faculty_id INT NOT NULL,
  skill_name VARCHAR(150),
  start_date DATE,
  end_date DATE,
  level ENUM('beginner','intermediate','advanced','expert'),
  ready_to_teach BOOLEAN DEFAULT FALSE,
  notes_available BOOLEAN DEFAULT FALSE,
  ppt_available BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  faculty_satisfaction INT CHECK (faculty_satisfaction BETWEEN 1 AND 5),
  course_satisfaction INT CHECK (course_satisfaction BETWEEN 1 AND 5),
  classroom_satisfaction INT CHECK (classroom_satisfaction BETWEEN 1 AND 5),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE batch_allocation_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  batch_id INT NOT NULL,
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  notified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed (passwords are bcrypt hashes of 'password123')
INSERT INTO users (role,name,email,password,mobile) VALUES
('super_admin','Super Admin','superadmin@edu.com','$2a$10$rXqLqJ8K9YHm1V1gQ8eQ/.lF0fHkR4EpFh7yZxfH8XJpQk6vGj7Sm','9999999999'),
('admin','Admin User','admin@edu.com','$2a$10$rXqLqJ8K9YHm1V1gQ8eQ/.lF0fHkR4EpFh7yZxfH8XJpQk6vGj7Sm','9888888888'),
('faculty','John Faculty','faculty@edu.com','$2a$10$rXqLqJ8K9YHm1V1gQ8eQ/.lF0fHkR4EpFh7yZxfH8XJpQk6vGj7Sm','9777777777'),
('student','Jane Student','student@edu.com','$2a$10$rXqLqJ8K9YHm1V1gQ8eQ/.lF0fHkR4EpFh7yZxfH8XJpQk6vGj7Sm','9666666666');

INSERT INTO courses (name,fees,duration_months) VALUES
('Full Stack Development',60000,6),('Data Science',75000,8),('Cloud Computing',50000,4);

INSERT INTO faculty (user_id,skills,students_completed,tasks_completed,students_placed,attendance_in,attendance_out)
VALUES (3,'React,Node,SQL',25,40,18,'09:00:00','18:00:00');

INSERT INTO batches (name,timing,type,course_id,faculty_id,capacity,start_date,end_date,status)
VALUES ('FS-Batch-A','9-11 AM','Weekday',1,3,10,'2025-01-15','2025-07-15','active');

INSERT INTO students (user_id,course_id,start_date,end_date,batch_id,attendance_percentage,fees_compliance,assessment_marks)
VALUES (4,1,'2025-01-15','2025-07-15',1,85.5,'compliant',82.0);

INSERT INTO payments (student_id,type,mode,amount,due_date,status) VALUES
(4,'emi','UPI',10000,'2025-02-15','paid'),
(4,'emi','UPI',10000,'2025-03-15','paid'),
(4,'emi','UPI',10000,'2025-04-15','overdue');

INSERT INTO attendance (student_id,batch_id,date,status,hours_completed) VALUES
(4,1,'2025-05-01','present',2),(4,1,'2025-05-02','present',2),(4,1,'2025-05-03','absent',0);

INSERT INTO assessments (student_id,date,marks,feedback) VALUES
(4,'2025-04-01',85,'Good'),(4,'2025-04-15',78,'Improving');

INSERT INTO skills (faculty_id,skill_name,start_date,end_date,level,ready_to_teach,notes_available,ppt_available)
VALUES (3,'React','2024-01-01','2024-06-01','expert',true,true,true);
