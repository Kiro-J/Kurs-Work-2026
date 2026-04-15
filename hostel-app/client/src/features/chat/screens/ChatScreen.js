import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import io from 'socket.io-client';
import { useSelector } from 'react-redux';
import Constants from 'expo-constants';
import { theme } from '../../../../theme';

const WS_URL = Constants.expoConfig?.extra?.wsUrl || process.env.WS_URL || 'http://192.168.1.100:5000';

export default function ChatScreen() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const { user } = useSelector((state) => state.auth);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const newSocket = io(WS_URL);
    setSocket(newSocket);

    newSocket.on('receive_message', (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => newSocket.close();
  }, []);

  const sendMessage = () => {
    if (!newMessage.trim() || !socket) return;

    const messageData = {
      roomId: 'general',
      message: newMessage,
      userId: user?.id,
      userName: user?.name,
      isAdmin: user?.role === 'admin',
      timestamp: new Date().toISOString(),
    };

    socket.emit('send_message', messageData);
    setMessages((prev) => [...prev, messageData]);
    setNewMessage('');
  };

  const renderMessage = ({ item }) => (
    <View style={[
      styles.messageBubble, 
      item.userId === user?.id ? styles.myMessage : styles.otherMessage
    ]}>
      <Text style={styles.senderName}>{item.userName || (item.isAdmin ? 'Админ' : 'Гость')}</Text>
      <Text style={styles.messageText}>{item.message}</Text>
      <Text style={styles.timestamp}>
        {new Date(item.timestamp).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={styles.messagesList}
      />
      
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={newMessage}
          onChangeText={setNewMessage}
          placeholder="Введите сообщение..."
          placeholderTextColor={theme.colors.textLight}
          multiline
        />
        <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
          <Ionicons name="send" size={24} color={theme.colors.white} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.backgroundSecondary },
  messagesList: { padding: 16 },
  messageBubble: { maxWidth: '80%', padding: 12, borderRadius: 16, marginBottom: 12 },
  myMessage: { alignSelf: 'flex-end', backgroundColor: theme.colors.primary, borderBottomRightRadius: 4 },
  otherMessage: { alignSelf: 'flex-start', backgroundColor: theme.colors.white, borderBottomLeftRadius: 4, ...theme.shadows.sm },
  senderName: { fontSize: 12, fontWeight: '600', color: theme.colors.white, marginBottom: 4 },
  messageText: { fontSize: 15, color: theme.colors.white },
  timestamp: { fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 4, textAlign: 'right' },
  inputContainer: { flexDirection: 'row', padding: 12, backgroundColor: theme.colors.white, borderTopWidth: 1, borderTopColor: theme.colors.border },
  input: { flex: 1, backgroundColor: theme.colors.backgroundSecondary, borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10, maxHeight: 100, fontSize: 15, color: theme.colors.text },
  sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },
});
