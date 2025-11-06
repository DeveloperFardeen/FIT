# 🏋️ My Fitness Journal

A simple, clean, and personal fitness tracking app built with **React Native + Expo**.  
Track your daily workouts, manage your custom exercise list, set monthly fitness goals, and update your profile — all stored **locally** using AsyncStorage.

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| 🏠 **Home Screen** | Check / uncheck exercises completed today. Progress resets daily. |
| 🏋️ **Workout Manager** | Add / Edit / Delete exercises you perform regularly. |
| 🎯 **Goal Tracking** | Set monthly workout goal and track your progress based on active days. |
| 👤 **Profile** | View and edit basic personal details like name, age, and weight. |
| 💾 **Offline Storage** | All data is stored locally using AsyncStorage — no internet required. |
| 🎁 **First Time Setup** | App loads default exercises and a sample profile on first launch. |

---

## 📱 Screens

| Screen | Purpose |
|--------|---------|
| **Home** | Shows today’s exercises. Tap to mark as completed. |
| **Workouts** | Manage (CRUD) the exercises list. Long press to delete. |
| **Goals** | Set a monthly workout target and view completion progress. |
| **Profile** | View & edit basic profile information. |

---

## 🗂 Data Storage Structure

The app uses **AsyncStorage** with these keys:

| Key | Stored Data |
|-----|-------------|
| `exercises` | Array of exercises `{ id, name, muscle }` |
| `today:YYYY-MM-DD` | IDs of exercises completed today |
| `profile` | User profile `{ name, age, weight }` |
| `goal` | Monthly goal `{ id, title, target }` |
| `firstRunCompleted` | Marks whether default data is already loaded |

---

## 🛠️ Tech Stack

- **React Native (Expo)**
- **Expo Router / React Navigation**
- **AsyncStorage** for persistence
- **@expo/vector-icons** for tab icons
- modern card UI styling with flex-based layouts

---

## 🚀 Getting Started

### 1️⃣ Clone Repo
```bash
git clone your-link-here
cd your-project-folder
```

### 2️⃣ Install Dependencies
```bash
npm install
```

### 3️⃣ Install Required Packages
```bash
npx expo install @react-native-async-storage/async-storage @expo/vector-icons
```

### 4️⃣ Run the App
```bash
npx expo start
```
Scan QR with your phone or run in simulator.

### 🧩 Folder Structure
```txt
app/
│
├── _layout.tsx            ← Root stack layout (keep this)
├── (tabs)/                ← Tab navigation folder
│   ├── _layout.tsx        ← Tab Navigator here ✅
│   ├── home.tsx           ← Home Screen
│   ├── workouts.tsx       ← Workout Screen
│   ├── goals.tsx          ← Goal Screen
│   └── profile.tsx        ← Profile Screen
│
└── index.tsx              ← Redirects to tabs automatically
```

### 🎨 UI Style

- Rounded cards
- Soft green accents
- Minimal clean typography
- Mobile-friendly spacing & touch targets

### 👤 Author

Fardeen Developer
Feel free to improve & customize the app as your fitness journey evolves 💪

### 🧘 Stay Consistent!

“Small daily improvements lead to big results.”
Track your workouts, stay accountable, and grow stronger — day by day.