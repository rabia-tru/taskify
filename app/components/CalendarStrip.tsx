import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface CalendarStripProps {
  selectedDate: string;
  onDateSelect: (date: string) => void;
}

function formatLocalDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getWeekDates() {
  const today = new Date();
  const currentDay = today.getDay();
  const diff = currentDay === 0 ? -6 : 1 - currentDay;
  
  const weekDates = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + diff + i);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    weekDates.push({
      id: i.toString(),
      day: dayNames[date.getDay()],
      date: date.getDate().toString(),
      fullDate: formatLocalDate(date),
    });
  }
  return weekDates;
}

export default function CalendarStrip({ selectedDate, onDateSelect }: CalendarStripProps) {
  const [weekDays, setWeekDays] = useState(getWeekDates());

  useEffect(() => {
    setWeekDays(getWeekDates());
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.listWrapper}>
        {weekDays.map((item) => {
          const isActive = item.fullDate === selectedDate;
          
          return (
            <TouchableOpacity 
              key={item.id}
              style={[styles.dayCard, isActive && styles.activeDayCard]}
              onPress={() => onDateSelect(item.fullDate)}
            >
              <Text style={[styles.dayText, isActive && styles.activeDayText]}>
                {item.day}
              </Text>
              
              <View style={[styles.dateCircle, isActive && styles.activeDateCircle]}>
                <Text style={[styles.dateText, isActive && styles.activeDateText]}>
                  {item.date}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.arrowContainer}>
        <Text style={styles.arrowText}>∨</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 5,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2026', 
  },
  listWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },
  dayCard: {
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  activeDayCard: {
    borderWidth: 1.5,
    borderColor: '#FF6C22', 
    backgroundColor: 'rgba(255, 108, 34, 0.05)',
  },
  dayText: {
    color: '#7D7F88',
    fontSize: 12,
    marginBottom: 6,
  },
  activeDayText: {
    color: '#FF6C22',
    fontWeight: 'bold',
  },
  dateCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeDateCircle: {
    backgroundColor: '#FF6C22', 
  },
  dateText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
  },
  activeDateText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  arrowContainer: {
    alignItems: 'center',
    marginTop: 4,
  },
  arrowText: {
    color: '#7D7F88',
    fontSize: 10,
  },
});