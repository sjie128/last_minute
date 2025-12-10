// App.js (Invigilator Dashboard for Expo Go) - MODIFIED to remove placeholder file dependency

import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, Image, ActivityIndicator } from 'react-native';
import axios from 'axios';

// !!! CRITICAL: REPLACE WITH YOUR SERVER URL !!!
// This MUST match the IP and port from your server.js (e.g., http://10.167.22.65:3000)
const SERVER_BASE_URL = 'http://10.167.22.65:3000'; 
const LOG_ENDPOINT = `${SERVER_BASE_URL}/api/attendance/latest`;

// Helper function to determine the color of the log entry
const getStatusStyle = (status) => {
 switch (status) {
  case 'VERIFIED':
    return { backgroundColor: '#e6ffe6', borderColor: '#4CAF50' }; // Light Green
  case 'DENIED':
    return { backgroundColor: '#ffe6e6', borderColor: '#F44336' }; // Light Redcase 'ERROR':
    return { backgroundColor: '#fffbe6', borderColor: '#FFC107' }; // Light Yellow
  default:
    return { backgroundColor: '#f0f0f0', borderColor: '#9E9E9E' };
  }
};

// Helper function to format the timestamp
const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-MY', { 
  hour: '2-digit', 
  minute: '2-digit', 
  second: '2-digit',
  hour12: false // 24-hour format
  });
};

export default function App() {
  const [logData, setLogData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

// --- Data Fetching Logic (Polling) ---
  const fetchAttendanceLog = async () => {
  try {
    const response = await axios.get(LOG_ENDPOINT);
    setLogData(response.data);
    if (isLoading) setIsLoading(false);
  } catch (error) {
  console.error("Error fetching log data:", error.message);
  // Optional: Display a red error banner in the app
  if (isLoading) setIsLoading(false);
    }
  };

  useEffect(() => {
  // 1. Initial Fetch
  fetchAttendanceLog();

  // 2. Set up Polling (Auto-Refresh every 5 seconds)
  const intervalId = setInterval(fetchAttendanceLog, 5000); 

  // 3. Clean up the interval when the component unmounts
  return () => clearInterval(intervalId);
  }, []); // Empty dependency array means this runs only on mount/unmount

  if (isLoading) {
    return (
    <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color="#007AFF" />
    <Text style={{ marginTop: 10 }}>Connecting to EduSecure Server...</Text>
    </View>
  );
}

  return (
    <View style={styles.container}>
    <Text style={styles.header}>MyKad EduSecure Dashboard</Text>
    <Text style={styles.subHeader}>Live Log ({new Date().toLocaleTimeString()})</Text>

    <View style={styles.legendContainer}>
    <Text style={[styles.legendText, {backgroundColor: '#4CAF50'}]}> VERIFIED </Text>
    <Text style={[styles.legendText, {backgroundColor: '#F44336'}]}> DENIED </Text>
    <Text style={[styles.legendText, {backgroundColor: '#FFC107'}]}> ERROR </Text>
    </View>

    <ScrollView style={styles.scrollView}>
    {logData.length === 0 ? (
      <Text style={styles.noDataText}>No attendance records found yet.</Text>
    ) : (
    logData.map((log) => (
      <View key={log.id} style={[styles.logCard, getStatusStyle(log.status)]}>
      <View style={styles.logHeader}>
      <Text style={styles.logStatus}>
      {log.status} ({formatTime(log.timestamp)})
      </Text>
      <Text style={[styles.tapType, { color: log.tap_type === 'ENTRY' ? '#2196F3' : '#FF9800' }]}>
      {log.tap_type}
      </Text>
      </View>

    <Text style={styles.logName}>
    {log.student_name} | Status: {log.current_status}
    </Text>
    <Text style={styles.logReason}>Reason: {log.reason}</Text>
    <Text style={styles.logExam}>Exam: {log.exam_title}</Text>

    {(log.live_photo_url || log.official_photo_url) && (
    <View style={styles.photoContainer}>
    <PhotoView 
      title="Official Photo" 
      source={`${SERVER_BASE_URL}${log.official_photo_url}`} 
    />
    <PhotoView 
      title="Live Scan Evidence" 
      source={log.live_photo_url ? `${SERVER_BASE_URL}${log.live_photo_url}` : null}
    />
    </View>
  )}
    </View>
  ))
  )}
  </ScrollView>
  </View>
 );
}

// Sub-component for displaying photos
const PhotoView = ({ title, source }) => {
// *** MODIFICATION: Removed the file requirement. ***
const imageSource = source ? { uri: source } : null; 

return (
  <View style={styles.photoView}>
  <Text style={styles.photoTitle}>{title}</Text>
  <View style={styles.imageWrapper}>
  <Image 
    style={styles.image} 
    source={imageSource} 
    onError={(e) => console.log(`Error loading image for ${title}:`, e.nativeEvent.error)}
  />
  {!imageSource && (
    // Display a text placeholder instead of a file placeholder
    <Text style={styles.placeholderText}>No Image Available</Text>
  )}
  </View>
  </View>
   );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
  },
  subHeader: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 10,
  },
  legendText: {
    marginHorizontal: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 5,
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 10,
  },
  logCard: {
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    borderWidth: 2,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  logStatus: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  tapType: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  logName: {  
    fontSize: 18,
    fontWeight: '600',
    marginTop: 5,
    marginBottom: 5,
  },
  logReason: {
    fontSize: 14,
    color: '#333',
    fontStyle: 'italic',
  },
  logExam: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  photoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  photoView: {
    width: '48%',
    alignItems: 'center',
  },
  photoTitle: {
    fontSize: 12,
    marginBottom: 5,
    fontWeight: 'bold',
  },
  // Wrapper for the image to hold the placeholder text
  imageWrapper: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f0f0f0', // Placeholder background color
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden', // Ensures image stays within bounds
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    position: 'absolute', // Allows it to overlay the wrapper background
  },
  placeholderText: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
    padding: 10,
  },
});