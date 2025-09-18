import React, { useState, useEffect } from "react";
import { View, Text, Button, StyleSheet, ScrollView, TextInput } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { ProgressBar } from "react-native-paper";

export default function App() {
  const [profile, setProfile] = useState({
    level: 1,
    xp: 0,
    coins: 0,
    stats: {
      strength: 0,
      iq: 0,
      speech: 0,
      finance: 0,
      relationships: 0,
    },
  });

  const [quests, setQuests] = useState([
    { id: 1, title: "Прочитать 'Богатый папа, бедный папа'", xp: 50, reward: 10, done: false },
    { id: 2, title: "Прочитать 'Самый богатый человек в Вавилоне'", xp: 50, reward: 10, done: false },
    { id: 3, title: "Сделать тренировку", xp: 10, reward: 2, done: false },
  ]);

  const saveData = async () => {
    try {
      await AsyncStorage.setItem("profile", JSON.stringify(profile));
      await AsyncStorage.setItem("quests", JSON.stringify(quests));
    } catch (e) {
      console.log("Ошибка сохранения", e);
    }
  };

  const loadData = async () => {
    try {
      const savedProfile = await AsyncStorage.getItem("profile");
      const savedQuests = await AsyncStorage.getItem("quests");
      if (savedProfile) setProfile(JSON.parse(savedProfile));
      if (savedQuests) setQuests(JSON.parse(savedQuests));
    } catch (e) {
      console.log("Ошибка загрузки", e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    saveData();
  }, [profile, quests]);

  const addXP = (amount, coins) => {
    setProfile((prev) => {
      let newXP = prev.xp + amount;
      let newLevel = prev.level;
      if (newXP >= 100) {
        newLevel += 1;
        newXP -= 100;
      }
      return {
        ...prev,
        xp: newXP,
        level: newLevel,
        coins: prev.coins + coins,
      };
    });
  };

  const toggleQuest = (id) => {
    setQuests((prev) =>
      prev.map((q) =>
        q.id === id && !q.done
          ? { ...q, done: true, rewardGiven: true } && addXP(q.xp, q.reward)
          : q
      )
    );
  };

  const updateStat = (stat, change) => {
    setProfile((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        [stat]: Math.max(0, prev.stats[stat] + change),
      },
    }));
  };

  function ProfileScreen() {
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Профиль</Text>
        <Text>Уровень: {profile.level}</Text>
        <Text>Опыт: {profile.xp}/100</Text>
        <Text>Монеты: {profile.coins}</Text>
        <Text style={styles.subtitle}>Характеристики</Text>
        {Object.keys(profile.stats).map((stat) => (
          <View key={stat} style={styles.statRow}>
            <Text>{stat}: {profile.stats[stat]}</Text>
            <Button title="+" onPress={() => updateStat(stat, 1)} />
            <Button title="-" onPress={() => updateStat(stat, -1)} />
          </View>
        ))}
      </ScrollView>
    );
  }

  function QuestsScreen() {
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Квесты</Text>
        {quests.map((quest) => (
          <View key={quest.id} style={styles.questRow}>
            <Text>{quest.title}</Text>
            <Button
              title={quest.done ? "✔ Выполнено" : "Выполнить"}
              onPress={() => toggleQuest(quest.id)}
              disabled={quest.done}
            />
          </View>
        ))}
      </ScrollView>
    );
  }

  function InventoryScreen() {
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Инвентарь</Text>
        <Text>📖 Книги, 💪 Навыки и т.п. можно добавлять здесь</Text>
      </ScrollView>
    );
  }

  function FinanceScreen() {
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Финансы</Text>
        <Text>Монеты: {profile.coins}</Text>
      </ScrollView>
    );
  }

  const Tab = createBottomTabNavigator();

  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Профиль" component={ProfileScreen} />
        <Tab.Screen name="Квесты" component={QuestsScreen} />
        <Tab.Screen name="Инвентарь" component={InventoryScreen} />
        <Tab.Screen name="Финансы" component={FinanceScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    marginTop: 10,
    marginBottom: 5,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 5,
  },
  questRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 10,
  },
});
