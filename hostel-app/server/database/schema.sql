-- =========================================
-- 0. Пользователи (для авторизации)
-- =========================================
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'guest',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- 1. Типы номеров
-- =========================================
CREATE TABLE IF NOT EXISTS room_types (
    room_type_id SERIAL PRIMARY KEY,
    type_name VARCHAR(100) NOT NULL
);

-- =========================================
-- 2. Характеристики / удобства
-- =========================================
CREATE TABLE IF NOT EXISTS metrics (
    metric_id SERIAL PRIMARY KEY,
    metric_name VARCHAR(255) NOT NULL
);

-- =========================================
-- 3. Связь: тип номера - характеристика
-- =========================================
CREATE TABLE IF NOT EXISTS room_type_metrics (
    room_type_id INT NOT NULL,
    metric_id INT NOT NULL,
    PRIMARY KEY (room_type_id, metric_id),
    FOREIGN KEY (room_type_id) REFERENCES room_types(room_type_id) ON DELETE CASCADE,
    FOREIGN KEY (metric_id) REFERENCES metrics(metric_id) ON DELETE CASCADE
);

-- =========================================
-- 4. Номера
-- =========================================
CREATE TABLE IF NOT EXISTS rooms (
    room_number INT PRIMARY KEY,
    area NUMERIC(10,2) NOT NULL,
    floor INT NOT NULL,
    room_type_id INT NOT NULL,
    price_per_night NUMERIC(10,2) DEFAULT 0,
    image_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (room_type_id) REFERENCES room_types(room_type_id)
);

-- =========================================
-- 5. Бронирования
-- =========================================
CREATE TABLE IF NOT EXISTS bookings (
    booking_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    booking_date DATE NOT NULL DEFAULT CURRENT_DATE,
    guest_count INT NOT NULL,
    check_in_date DATE NOT NULL,
    booking_info TEXT,
    check_out_date DATE NOT NULL,
    room_number INT NOT NULL,
    total_price NUMERIC(12,2),
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (room_number) REFERENCES rooms(room_number)
);

-- =========================================
-- 6. Контроль бронирования
-- =========================================
CREATE TABLE IF NOT EXISTS booking_controls (
    booking_control_id SERIAL PRIMARY KEY,
    booking_id INT NOT NULL,
    control_date DATE NOT NULL,
    status VARCHAR(50) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
);

-- =========================================
-- 7. Заезд / Выезд
-- =========================================
CREATE TABLE IF NOT EXISTS check_in_out (
    check_id SERIAL PRIMARY KEY,
    room_number INT NOT NULL,
    event_date DATE NOT NULL,
    guest_count INT NOT NULL,
    status VARCHAR(50) NOT NULL,
    processed_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_number) REFERENCES rooms(room_number),
    FOREIGN KEY (processed_by) REFERENCES users(user_id)
);

-- =========================================
-- 8. Статус номера
-- =========================================
CREATE TABLE IF NOT EXISTS room_status (
    status_id SERIAL PRIMARY KEY,
    room_number INT NOT NULL,
    status_datetime TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) NOT NULL,
    FOREIGN KEY (room_number) REFERENCES rooms(room_number)
);

-- =========================================
-- 9. Услуги
-- =========================================
CREATE TABLE IF NOT EXISTS services (
    service_id SERIAL PRIMARY KEY,
    service_name VARCHAR(255) NOT NULL,
    price NUMERIC(12,2) NOT NULL
);

-- =========================================
-- 10. Проживания
-- =========================================
CREATE TABLE IF NOT EXISTS stays (
    stay_id SERIAL PRIMARY KEY,
    booking_id INT,
    stay_date DATE NOT NULL,
    guest_count INT NOT NULL,
    check_in_date DATE NOT NULL,
    stay_info TEXT,
    check_out_date DATE NOT NULL,
    total_cost NUMERIC(12,2),
    room_number INT NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id),
    FOREIGN KEY (room_number) REFERENCES rooms(room_number)
);

-- =========================================
-- 11. Услуги проживания
-- =========================================
CREATE TABLE IF NOT EXISTS stay_services (
    stay_id INT NOT NULL,
    service_id INT NOT NULL,
    service_cost NUMERIC(12,2) NOT NULL,
    quantity INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (stay_id, service_id),
    FOREIGN KEY (stay_id) REFERENCES stays(stay_id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(service_id) ON DELETE CASCADE
);

-- =========================================
-- 12. Сообщения чата
-- =========================================
CREATE TABLE IF NOT EXISTS messages (
    message_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    content TEXT NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Индексы
CREATE INDEX IF NOT EXISTS idx_bookings_room ON bookings(room_number);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(check_in_date, check_out_date);
CREATE INDEX IF NOT EXISTS idx_rooms_type ON rooms(room_type_id);
CREATE INDEX IF NOT EXISTS idx_stays_room ON stays(room_number);

-- Триггер updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Seed Data
INSERT INTO room_types (type_name) VALUES ('Standard'), ('Deluxe'), ('Suite'), ('Family');
INSERT INTO metrics (metric_name) VALUES ('Wi-Fi'), ('TV'), ('Air Conditioning'), ('Mini Bar'), ('Safe'), ('Balcony'), ('City View');
INSERT INTO room_type_metrics (room_type_id, metric_id) VALUES 
(1,1),(1,2),(1,3), (2,1),(2,2),(2,3),(2,4),(2,5), (3,1),(3,2),(3,3),(3,4),(3,5),(3,6),(3,7), (4,1),(4,2),(4,3),(4,5),(4,7);
INSERT INTO rooms (room_number, area, floor, room_type_id, price_per_night, image_url, is_active) VALUES 
(101,20.5,1,1,3500,'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800',TRUE),
(102,22.0,1,1,3500,'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',TRUE),
(201,35.0,2,2,5500,'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800',TRUE),
(202,38.0,2,2,5500,'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800',TRUE),
(301,55.0,3,3,8500,'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',TRUE),
(401,65.0,4,4,10500,'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',TRUE);
INSERT INTO services (service_name, price) VALUES ('Breakfast',500),('Airport Transfer',1500),('Laundry',300),('Room Service',200),('Spa Access',1000);
INSERT INTO room_status (room_number, status_datetime, status) VALUES 
(101,NOW(),'clean'),(102,NOW(),'clean'),(201,NOW(),'occupied'),(202,NOW(),'clean'),(301,NOW(),'maintenance'),(401,NOW(),'clean');
