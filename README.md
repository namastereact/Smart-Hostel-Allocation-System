# Smart Hostel Room Allocation System

A simple **browser-based hostel room allocation system**. It lets you:

- **Add rooms** with capacity, AC, and attached washroom flags.
- **View all rooms** in a table, including remaining capacity per room.
- **Search rooms** by:
  - Minimum required capacity (number of students)
  - AC required (Yes / No / Doesn't matter)
  - Attached washroom required (Yes / No / Doesn't matter)
- **Automatically allocate** the *smallest possible* room that satisfies all conditions, and update its remaining capacity.

> Frontend only – everything runs in the browser using HTML, CSS, and JavaScript (no backend or database required).

---

## 1. Project Structure

- `index.html` – Main UI layout (Add Room form, Rooms table, Search & Allocate panel, output area).
- `styles.css` – Advanced, modern styling for the dashboard layout.
- `app.js` – Business logic for managing rooms, searching, and allocation.
- `README.md` – This documentation file.

---

## 2. Data Model

Each room is stored in memory as a JavaScript object with these fields:

- **`roomNo`**: Unique room number (e.g. `"A-101"`).
- **`capacity`**: Maximum number of students in the room.
- **`availableCapacity`**: Remaining free beds (decreases as allocations happen).
- **`hasAC`**: `true` if the room has AC, otherwise `false`.
- **`hasAttachedWashroom`**: `true` if the room has an attached washroom, otherwise `false`.

Rooms are kept in an in-memory array in `app.js`:

```js
const rooms = [];
```

---

## 3. Core Features

### 3.1 Add Room

**UI**: The *Add Room* form allows you to enter:

- Room Number
- Capacity
- Has AC (checkbox)
- Attached Washroom (checkbox)

**Validation**:

- Room number and capacity are required.
- Capacity must be a positive number.
- Room numbers must be **unique** – duplicates are rejected with an error message.

On success, the room is added to the list and you see a green success message.

### 3.2 View All Rooms

The **All Rooms** panel shows a table with:

- Room No
- Capacity
- Available (beds left)
- AC (Yes/No)
- Attached Washroom (Yes/No)

Above the table, there are **summary statistic cards**:

- Total rooms
- Total beds
- Occupied beds
- Free beds

These update automatically when you add rooms or allocate students.

### 3.3 Search Rooms

The **Search & Allocate** panel contains a shared form. You can use it in two ways:

- **Search Matching Rooms** button:
  - Filters rooms by:
    - Minimum required capacity (number of students field)
    - AC requirement (Yes / No / Doesn't matter)
    - Attached washroom requirement (Yes / No / Doesn't matter)
  - Shows all matching rooms in the output panel without changing any capacities.

### 3.4 Allocate Room (AllocateRoom)

The **Allocate Best Room** button implements:

```text
AllocateRoom(students, needsAC, needsWashroom)
```

Algorithm:

1. Filter rooms whose **`availableCapacity >= students`**.
2. Apply AC and attached washroom requirements.
3. From the filtered list, pick the room with the **smallest `availableCapacity`** (smallest room that still fits the group).
4. If no room satisfies the conditions, show **“No room available that satisfies all conditions.”**
5. If a room is found:
   - Decrease its `availableCapacity` by the number of students allocated.
   - Update the table and stats.
   - Show details in the output panel.

---

## 4. How to Run

Because this is a pure frontend app:

1. Open the project folder:  
   `Hostel Allocate system`
2. Double-click `index.html` to open it in a modern browser (Chrome, Edge, etc.).
3. Start using the app:
   - Add several rooms in **Add Room**.
   - View them in **All Rooms**.
   - Use **Search & Allocate** to search or allocate.

No build step or server is needed.

---

## 5. Possible Extensions (Ideas)

If you want to extend this project further (for assignments or portfolio):

- **Persistence**: Save rooms to `localStorage` so they remain after refresh.
- **Deallocation / Move students**: Allow freeing capacity or moving students between rooms.
- **Authentication**: Admin login for managing rooms, student login for viewing allocations.
- **Backend & Database**: Implement with Node.js/Express, Java/Spring Boot, or any stack and store rooms in a real DB (MySQL, PostgreSQL, etc.).
- **Reporting**: Export current allocation as PDF/Excel.

---

## 6. Credits

- **Made by Ayush Sahu**

