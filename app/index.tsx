import Ionicons from "@expo/vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useFocusEffect } from "@react-navigation/native";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { ThemeProvider, useTheme } from "../contexts/ThemeContext";

/* ----------------------------- Storage Keys ----------------------------- */
const K = {
  exercises: "exercises",           // Exercise[]
  today: "today:",                  // today:<YYYY-MM-DD> -> number[] of exercise IDs checked
  profile: "profile",               // Profile
  goal: "goal",                     // Goal
  firstRun: "firstRunCompleted",
} as const;

/* ------------------------------ Theme Colors ----------------------------- */
const getThemeColors = (isDark: boolean) => ({
  background: isDark ? '#111827' : '#f3f4f6',
  card: isDark ? '#1f2937' : '#ffffff',
  text: isDark ? '#f9fafb' : '#111827',
  textSecondary: isDark ? '#9ca3af' : '#6b7280',
  border: isDark ? '#374151' : '#e5e7eb',
  success: isDark ? '#22c55e' : '#22c55e',
  primary: isDark ? '#3b82f6' : '#3b82f6',
  muted: isDark ? '#6b7280' : '#9ca3af',
  });


/* --------------------------------- Types -------------------------------- */
type Exercise = { id: number; name: string; sets: string };
type Profile = { name: string; age: number; weight: number };
type Goal = { id: number; title: string; target: number }; // target = total sessions this month

/* ------------------------------ Default Data ---------------------------- */
const DEFAULT_EXERCISES: Exercise[] = [
  { id: 1, name: "Jumping Jacks", sets: "3X10" },
  { id: 2, name: "Push Ups", sets: "3X15" },
  { id: 3, name: "Bodyweight Squats", sets: "3X15" },
  { id: 4, name: "Plank", sets: "2 min" },
  { id: 5, name: "Lunges", sets: "3X15" },
  { id: 6, name: "Streches", sets: "10 min" },
];

const DEFAULT_PROFILE: Profile = { name: "Your Name", age: 21, weight: 68 };

const DEFAULT_GOAL: Goal = {
  id: 1,
  title: "Workouts this month",
  target: 12,
};

/* --------------------------------- Utils -------------------------------- */
const todayKey = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const monthRangeKeys = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = d.getMonth(); // 0-based
  const first = new Date(yyyy, mm, 1);
  const nextMonth = new Date(yyyy, mm + 1, 1);
  const days = Math.round((+nextMonth - +first) / (1000 * 60 * 60 * 24));
  const keys: string[] = [];
  for (let i = 1; i <= days; i++) {
    const dt = new Date(yyyy, mm, i);
    const k = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(dt.getDate()).padStart(2, "0")}`;
    keys.push(k);
  }
  return keys;
};

const id = () => Date.now() + Math.floor(Math.random() * 1000);

/* --------------------------- First-run bootstrap ------------------------ */
async function ensureDefaults() {
  const first = await AsyncStorage.getItem(K.firstRun);
  if (first) return;

  await AsyncStorage.multiSet([
    [K.exercises, JSON.stringify(DEFAULT_EXERCISES)],
    [K.profile, JSON.stringify(DEFAULT_PROFILE)],
    [K.goal, JSON.stringify(DEFAULT_GOAL)],
    [K.firstRun, "1"],
  ]);
}

/* ================================ Screens =============================== */
/* ------------------------------- Home ---------------------------------- */
function HomeScreen() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [checked, setChecked] = useState<number[]>([]); // exercise IDs for today
  const { isDark } = useTheme();
  const colors = getThemeColors(isDark);

  useFocusEffect(
    React.useCallback(() => {
      (async () => {
        await ensureDefaults();
        const ex = await AsyncStorage.getItem(K.exercises);
        if (ex) setExercises(JSON.parse(ex));
        const saved = await AsyncStorage.getItem(K.today + todayKey());
        setChecked(saved ? JSON.parse(saved) : []);
      })();
    }, [])
  );

  const toggle = async (eid: number) => {
    const next = checked.includes(eid)
      ? checked.filter((x) => x !== eid)
      : [...checked, eid];
    setChecked(next);
    await AsyncStorage.setItem(K.today + todayKey(), JSON.stringify(next));
  };

  const allDone = exercises.length > 0 && checked.length === exercises.length;

  const s = getStyles(isDark);

  return (
    <View style={s.screen}>
      <TopHeader title="Fitness Tracker" />
      <ScrollView contentContainerStyle={s.contentPad}>
        <Card title="Today's Workout" subtitle={new Date().toDateString()}>
          {exercises.length === 0 ? (
            <Text style={s.muted}>No exercises configured yet.</Text>
          ) : (
            exercises.map((ex) => (
              <Pressable
                key={ex.id}
                onPress={() => toggle(ex.id)}
                style={[
                  s.rowItem,
                  { borderColor: checked.includes(ex.id) ? colors.success : colors.border },
                ]}
              >
                <View
                  style={[
                    s.checkbox,
                    checked.includes(ex.id) && { backgroundColor: colors.success, borderColor: colors.success },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text style={s.rowTitle}>{ex.name}</Text>
                  <Text style={s.rowSub}>{ex.sets}</Text>
                </View>
                {checked.includes(ex.id) && (
                  <Ionicons name="checkmark-circle" size={22} color={colors.success} />
                )}
              </Pressable>
            ))
          )}

          <View style={[s.rowBetween, { marginTop: 8 }]}>
            <Text style={s.muted}>
              {checked.length}/{exercises.length} done
            </Text>
            {allDone && (
              <View style={s.pillSuccess}>
                <Ionicons name="trophy" size={16} color={isDark ? '#f0fdf4' : '#064e3b'} />
                <Text style={s.pillSuccessText}>Completed</Text>
              </View>
            )}
          </View>
        </Card>

        <Card title="Quick Tips">
          <Text style={s.tip}>• Keep rest short (45–60s)</Text>
          <Text style={s.tip}>• Focus on form, not speed</Text>
        </Card>
      </ScrollView>
    </View>
  );
}

/* ---------------------------- Workouts (CRUD) --------------------------- */
function WorkoutScreen() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Exercise | null>(null);
  const [name, setName] = useState("");
  const [sets, setSets] = useState("");
  const { isDark } = useTheme();
  const colors = getThemeColors(isDark);

  useEffect(() => {
    (async () => {
      await ensureDefaults();
      const ex = await AsyncStorage.getItem(K.exercises);
      if (ex) setExercises(JSON.parse(ex));
    })();
  }, []);

  const saveAll = async (list: Exercise[]) => {
    setExercises(list);
    await AsyncStorage.setItem(K.exercises, JSON.stringify(list));
  };

  const openAdd = () => {
    setEditing(null);
    setName("");
    setSets("");
    setModalVisible(true);
  };

  const openEdit = (ex: Exercise) => {
    setEditing(ex);
    setName(ex.name);
    setSets(ex.sets);
    setModalVisible(true);
  };

  const onSave = async () => {
    if (!name.trim() || !sets.trim())
      return Alert.alert("Missing", "Please enter name and sets.");
    if (editing) {
      const next = exercises.map((e) =>
        e.id === editing.id ? { ...e, name: name.trim(), sets: sets.trim() } : e
      );
      await saveAll(next);
    } else {
      const next = [...exercises, { id: id(), name: name.trim(), sets: sets.trim() }];
      await saveAll(next);
    }
    setModalVisible(false);
  };

  const onDelete = (ex: Exercise) =>
    Alert.alert("Delete Exercise", `Remove "${ex.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const next = exercises.filter((e) => e.id !== ex.id);
          await saveAll(next);
        },
      },
    ]);

  const s = getStyles(isDark);

  return (
    <View style={s.screen}>
      <TopHeader title="Fitness Tracker" />
      <ScrollView contentContainerStyle={s.contentPad}>
        <Card title="Your Exercises" subtitle="Tap to edit, long-press to delete">
          {exercises.length === 0 ? (
            <Text style={[s.muted, { paddingVertical: 8 }]}>
              No exercises yet. Add one below.
            </Text>
          ) : (
            exercises.map(item => (
              <Pressable
          key={item.id}
          onPress={() => openEdit(item)}
          onLongPress={() => onDelete(item)}
          style={s.rowItem}
              >
          <View style={[s.iconBadge]}>
            <Ionicons name="barbell" size={16} color={isDark ? '#f0fdf4' : '#065f46'} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.rowTitle}>{item.name}</Text>
            <Text style={s.rowSub}>{item.sets}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>
            ))
          )}
        </Card>

        <Card title="Quick Tips">
          <Text style={s.tip}>• Hit different Muscle Group on different Days</Text>
          <Text style={s.tip}>• Atleast two rest-days in a week </Text>
        </Card>
      </ScrollView>

      <FAB label="Add Exercise" onPress={openAdd} />

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>
              {editing ? "Edit Exercise" : "Add Exercise"}
            </Text>
            <TextInput
              placeholder="Exercise Name"
              value={name}
              onChangeText={setName}
              style={s.input}
            />
            <TextInput
              placeholder="Sets/Duration (e.g. 3X15/ 2 min)"
              value={sets}
              onChangeText={setSets}
              style={s.input}
            />
            <View style={s.rowBetween}>
              <Button text="Cancel" onPress={() => setModalVisible(false)} variant="ghost" />
              <Button text="Save" onPress={onSave} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ------------------------------- Goals ---------------------------------- */
function GoalScreen() {
  const [goal, setGoal] = useState<Goal | null>(null);
  const [targetInput, setTargetInput] = useState("");
  const { isDark } = useTheme();
  const colors = getThemeColors(isDark);

  // compute progress: number of days this month with any completion
  const [progress, setProgress] = useState(0);

  // history for this month
  const [monthHistory, setMonthHistory] = useState<{ date: string; dateLabel: string; count: number }[]>([]);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("calendar");

  useFocusEffect(
    React.useCallback(() => {
      let active = true;
      (async () => {
        await ensureDefaults();
        const g = await AsyncStorage.getItem(K.goal);
        if (!active) return;
        setGoal(g ? JSON.parse(g) : DEFAULT_GOAL);

        // count progress days + build history list
        const keys = monthRangeKeys();
        let progressCount = 0;
        const historyList: { date: string; dateLabel: string; count: number }[] = [];

        for (const k of keys) {
          const saved = await AsyncStorage.getItem(K.today + k);
          const arr: number[] = saved ? JSON.parse(saved) : [];
          if (arr.length > 0) progressCount++;

          const readable = new Date(k).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });

          historyList.push({ date: k, dateLabel: readable, count: arr.length });

          if (!active) break;
        }

        if (!active) return;
        setProgress(progressCount);
        setMonthHistory(historyList.reverse()); // newest first
      })();

      return () => {
        active = false;
      };
    }, [])
  );

  const pct = useMemo(() => {
    const t = goal?.target ?? 1;
    return Math.min(100, Math.round((progress / t) * 100));
  }, [goal, progress]);

  const saveTarget = async () => {
    const t = parseInt(targetInput, 10);
    if (!t || t <= 0) return Alert.alert("Invalid", "Enter a positive number.");
    const next = { ...(goal ?? DEFAULT_GOAL), target: t };
    setGoal(next);
    await AsyncStorage.setItem(K.goal, JSON.stringify(next));
    setTargetInput("");
    Alert.alert("Saved", "Monthly target updated.");
  };
  
  const s = getStyles(isDark);

  return (
    <View style={s.screen}>
      <TopHeader title="Fitness Tracker" />
      <ScrollView contentContainerStyle={s.contentPad}>
        <Card title="Monthly Goal" subtitle={goal?.title}>
          <View style={{ gap: 8 }}>
            <Text style={s.metricBig}>
              {progress} / {goal?.target ?? 0}
            </Text>
            <ProgressBar value={pct} />
            <Text style={s.muted}>{pct}% completed this month</Text>
          </View>
        </Card>

        <Card title="Set Target">
          <TextInput
            placeholder="e.g. 16"
            keyboardType="numeric"
            value={targetInput}
            onChangeText={setTargetInput}
            style={s.input}
          />
          <Button text="Save Target" onPress={saveTarget} />
        </Card>

        {/* History Card */}
        <Card title="Workout History" subtitle="This month">
          {/* Toggle */}
          <View style={[s.rowBetween, { marginBottom: 12 }]}>
            <Text style={s.muted}>View Mode</Text>
            <TouchableOpacity
              onPress={() => setViewMode(viewMode === "list" ? "calendar" : "list")}
              style={s.switchBtn}
            >
              <Text style={s.switchText}>
                {viewMode === "list" ? "📆 Calendar View" : "📋 List View"}
              </Text>
            </TouchableOpacity>
          </View>

          {viewMode === "list" ? (
            /* ---- LIST VIEW ---- */
            monthHistory.length === 0 ? (
              <Text style={s.muted}>No workout activity recorded.</Text>
            ) : (
              monthHistory.map((day) => (
                <View key={day.date} style={s.rowBetween}>
                  <Text style={s.rowTitle}>{day.dateLabel}</Text>
                  <Text style={s.rowSub}>
                    {day.count > 0 ? `✅ ${day.count} done` : "Rest Day"}
                  </Text>
                </View>
              ))
            )
          ) : (
            /* ---- CALENDAR VIEW ---- */
            <View style={s.calendarGrid}>
              {monthHistory.map((day) => (
                <View
                  key={day.date}
                  style={[
                    s.calendarCell,
                    day.count > 0
                      ? { backgroundColor: `rgba(34,197,94,${0.2 + day.count * 0.1})` }
                      : { backgroundColor: colors.border },
                  ]}
                >
                  <Text style={s.calendarCellText}>
                    {new Date(day.date).getDate()}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </Card>


      </ScrollView>
    </View>
  );
}

/* ------------------------------- Profile -------------------------------- */
function ProfileScreen() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const { theme, toggleTheme, isDark } = useTheme();
  const colors = getThemeColors(isDark);

  useEffect(() => {
    (async () => {
      await ensureDefaults();
      const p = await AsyncStorage.getItem(K.profile);
      const parsed: Profile = p ? JSON.parse(p) : DEFAULT_PROFILE;
      setProfile(parsed);
      setName(parsed.name);
      setAge(String(parsed.age));
      setWeight(String(parsed.weight));
    })();
  }, []);

  const save = async () => {
    if (!name.trim() || !age.trim() || !weight.trim())
      return Alert.alert("Missing", "Please fill all fields.");
    const next: Profile = {
      name: name.trim(),
      age: parseInt(age, 10),
      weight: parseFloat(weight),
    };
    setProfile(next);
    await AsyncStorage.setItem(K.profile, JSON.stringify(next));
    setEditOpen(false);
  };

  
  const s = getStyles(isDark);

  return (
    <View style={s.screen}>
      <TopHeader title="Fitness Tracker" />
      <ScrollView contentContainerStyle={s.contentPad}>
        <Card title="Profile">
          <View style={[s.rowBetween, { marginBottom: 8 }]}>
            <View style={s.avatar}>
              <Text style={s.avatarTxt}>
                {(profile?.name ?? "Y N")
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </Text>
            </View>
            <Button text="Edit" onPress={() => setEditOpen(true)} />
          </View>
          <Row label="Name" value={profile?.name ?? "-"} />
          <Row label="Age" value={String(profile?.age ?? "-")} />
          <Row label="Weight" value={`${profile?.weight ?? "-"} kg`} />
        </Card>

        <Card title="Settings">
          <View style={[s.rowBetween, { paddingVertical: 8 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons name={isDark ? 'moon' : 'sunny'} size={24} color={colors.text} />
              <View>
                <Text style={[s.rowTitle, { color: colors.text }]}>Dark Mode</Text>
                <Text style={[s.rowSub, { color: colors.textSecondary }]}>Toggle app theme</Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#e5e7eb', true: '#22c55e' }}
              thumbColor={isDark ? '#f9fafb' : '#f3f4f6'}
            />
          </View>
        </Card>
      </ScrollView>

      <Modal visible={editOpen} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Edit Profile</Text>
            <TextInput value={name} onChangeText={setName} style={s.input} placeholder="Name" />
            <TextInput value={age} onChangeText={setAge} style={s.input} placeholder="Age" keyboardType="numeric" />
            <TextInput value={weight} onChangeText={setWeight} style={s.input} placeholder="Weight (kg)" keyboardType="numeric" />
            <View style={s.rowBetween}>
              <Button text="Cancel" variant="ghost" onPress={() => setEditOpen(false)} />
              <Button text="Save" onPress={save} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ============================== App + Tabs ============================== */
const Tab = createBottomTabNavigator();

function AppContent() {
  const { isDark } = useTheme();
  const colors = getThemeColors(isDark);

  return (
    <>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: "#22c55e",
          tabBarInactiveTintColor: "#a3a3a3",
          tabBarStyle: { 
            height: 64, 
            backgroundColor: colors.card, 
            borderTopColor: colors.border 
          },
          tabBarIcon: ({ color, size }) => {
            const map: Record<string, keyof typeof Ionicons.glyphMap> = {
              Home: "checkbox",
              Workouts: "barbell",
              Goals: "flag",
              Profile: "person",
            };
            return <Ionicons name={map[route.name]} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Workouts" component={WorkoutScreen} />
        <Tab.Screen name="Goals" component={GoalScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

/* ============================== UI Primitives =========================== */
function TopHeader({ title }: { title: string }) {
  const { isDark } = useTheme();
  const s = getStyles(isDark);

  return (
    <View style={s.topHeader}>
      <Text style={s.topHeaderTitle}>{title}</Text>
    </View>
  );
}

function Card({
  title,
  subtitle,
  children,
}: React.PropsWithChildren<{ title: string; subtitle?: string }>) {
  const { isDark } = useTheme();
  
  const s = getStyles(isDark);

  return (
    <View style={s.card}>
      <Text style={s.cardTitle}>{title}</Text>
      {subtitle ? <Text style={s.cardSub}>{subtitle}</Text> : null}
      <View style={{ marginTop: 8 }}>{children}</View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const { isDark } = useTheme();
  const s = getStyles(isDark);
  
  return (
    <View style={s.rowBetween}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowVal}>{value}</Text>
    </View>
  );
}

function Button({
  text,
  onPress,
  variant = "solid",
}: {
  text: string;
  onPress: () => void;
  variant?: "solid" | "ghost";
}) {
  const { isDark } = useTheme();
  const s = getStyles(isDark);
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        s.btn,
        variant === "ghost" && { backgroundColor: "transparent", borderColor: "#e5e7eb", borderWidth: 1 },
      ]}
    >
      <Text style={[s.btnTxt, variant === "ghost" && { color: "#111827" }]}>{text}</Text>
    </TouchableOpacity>
  );
}

function FAB({ label, onPress }: { label: string; onPress: () => void }) {
  const { isDark } = useTheme();
  const s = getStyles(isDark);
  return (
    <TouchableOpacity onPress={onPress} style={s.fab}>
      <Ionicons name="add" size={18} color="#fff" />
      <Text style={s.fabTxt}>{label}</Text>
    </TouchableOpacity>
  );
}

function ProgressBar({ value }: { value: number }) {
  const { isDark } = useTheme();
  const s = getStyles(isDark);

  return (
    <View style={s.progressOuter}>
      <View style={[s.progressInner, { width: `${Math.max(0, Math.min(100, value))}%` }]} />
    </View>
  );
}

/* --------------------------------- Styles ------------------------------- */
const getStyles = (isDark: boolean) => {
  const colors = getThemeColors(isDark);
  
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    contentPad: { padding: 16, paddingBottom: 32},
    topHeader: {
      marginTop: 32,
      paddingVertical: 16,
      paddingHorizontal: 16,
      backgroundColor: colors.card,
    },
    topHeaderTitle: { fontSize: 20, fontWeight: "700", color: colors.text },

    card: {
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 16,
      marginBottom: 14,
      shadowColor: "#000",
      shadowOpacity: 0.06,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 3,
    },
    cardTitle: { fontSize: 18, fontWeight: "700", color: colors.text },
    cardSub: { marginTop: 2, color: colors.textSecondary },

    rowItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    rowTitle: { fontSize: 16, fontWeight: "600", color: colors.text },
    rowSub: { fontSize: 13, color: colors.textSecondary },

    checkbox: {
      width: 18,
      height: 18,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },

    rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    rowLabel: { color: "#6b7280" },
    rowVal: { color: colors.text, fontWeight: "600" },

    muted: { color: colors.muted },
    metricBig: { fontSize: 28, fontWeight: "800", color: colors.text },
    tip: { color: colors.textSecondary, marginBottom: 6 },

    iconBadge: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: isDark ? '#065f46' : '#d1fae5',
      alignItems: "center",
      justifyContent: "center",
      marginRight: 4,
    },

    pillSuccess: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: isDark ? '#064e3b' : '#a7f3d0',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
    },
    pillSuccessText: { color: isDark ? '#f0fdf4' : '#064e3b', fontWeight: "700" },

    /* Buttons / Inputs / Modal */
    btn: {
      backgroundColor: colors.success,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 12,
      alignItems: "center",
    },
    btnTxt: { color: "#fff", fontWeight: "700" },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 12,
      marginBottom: 10,
      backgroundColor: colors.card,
      color: colors.text,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: isDark ? "rgba(0,0,0,0.7)" : "rgba(0,0,0,0.45)",
      alignItems: "center",
      justifyContent: "center",
      padding: 16,
    },
    modalCard: {
      width: "100%",
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
    },
    modalTitle: { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: 10 },

    /* FAB */
    fab: {
      position: "absolute",
      right: 16,
      bottom: 30,
      backgroundColor: colors.success,
      borderRadius: 999,
      paddingVertical: 12,
      paddingHorizontal: 14,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      elevation: 6,
      shadowColor: "#000",
      shadowOpacity: 0.15,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 6 },
    },
    fabTxt: { color: "#fff", fontWeight: "800" },

    /* Progress */
    progressOuter: {
      height: 10,
      backgroundColor: colors.border,
      borderRadius: 999,
      overflow: "hidden",
    },
    progressInner: { height: "100%", backgroundColor: colors.success },

    /* Avatar */
    avatar: {
      width: 56,
      height: 56,
      borderRadius: 999,
      backgroundColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarTxt: { color: colors.muted, fontWeight: "800", fontSize: 18 },

    /* History View Switch */
    switchBtn: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      backgroundColor: colors.border,
      borderRadius: 8,
    },
    switchText: { color: colors.text, fontSize: 13, fontWeight: "600" },

    calendarGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
      marginTop: 6,
    },
    calendarCell: {
      width: 40,
      height: 40,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    calendarCellText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
    },
  });
}
