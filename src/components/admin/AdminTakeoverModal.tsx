import React, { useState } from 'react';
import {
  Alert,
  Modal,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text } from '@/components/common';
import { Icon } from '@/components/common/Icon';

interface AdminTakeoverModalProps {
  visible: boolean;
  requestTitle: string;
  assignedVolunteerName?: string;
  onConfirmTakeover: (note: string) => void;
  onClose: () => void;
}

const QUICK_NOTES = [
  'Urgent timeline — Admin squad taking over directly',
  'High-priority municipal ward drive',
  'Special equipment & heavy digging required',
  'Reassigning due to volunteer schedule conflict',
];

export const AdminTakeoverModal: React.FC<AdminTakeoverModalProps> = ({
  visible,
  requestTitle,
  assignedVolunteerName,
  onConfirmTakeover,
  onClose,
}) => {
  const [note, setNote] = useState('');
  const hasAssignedVolunteer = !!assignedVolunteerName;

  const handleClose = () => {
    setNote('');
    onClose();
  };

  const handleConfirm = () => {
    if (hasAssignedVolunteer && !note.trim()) {
      Alert.alert(
        'Note for Volunteer Required',
        `Please enter a short note explaining why the Admin squad is taking over from ${assignedVolunteerName}.`
      );
      return;
    }

    const cleanNote = note.trim() || 'Aanandvan Direct Mobile Squad assigned for direct execution.';
    setNote('');
    onConfirmTakeover(cleanNote);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={styles.iconCircle}>
                <Icon name="shield" size={18} color="#163E2B" />
              </View>
              <Text style={styles.title}>Admin Squad Takeover</Text>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Icon name="close" size={18} color="#374151" />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle} numberOfLines={2}>
            Assign &ldquo;{requestTitle}&rdquo; directly to the Aanandvan Direct Mobile Squad.
          </Text>

          {hasAssignedVolunteer && (
            <View style={styles.volunteerBanner}>
              <Icon name="info" size={15} color="#92400E" />
              <Text style={styles.volunteerBannerText}>
                Currently assigned to <Text style={styles.boldText}>{assignedVolunteerName}</Text>. Your note will be sent to them.
              </Text>
            </View>
          )}

          <Text style={styles.label}>Quick reasons</Text>
          <View style={styles.chipsWrap}>
            {QUICK_NOTES.map((item) => {
              const selected = note.trim() === item;
              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.chip, selected && styles.chipActive]}
                  onPress={() => setNote(item)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>
            {hasAssignedVolunteer ? 'Note for Volunteer *' : 'Takeover Note (Optional)'}
          </Text>
          <TextInput
            style={styles.input}
            placeholder={
              hasAssignedVolunteer
                ? `Explain to ${assignedVolunteerName} why Admin is taking over...`
                : 'Add instructions or reason for Admin squad takeover...'
            }
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            value={note}
            onChangeText={setNote}
          />

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={handleClose}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={handleConfirm}
              activeOpacity={0.85}
            >
              <Text style={styles.confirmText}>Confirm Takeover</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EBF4EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#163E2B',
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: 12.5,
    color: '#4B5563',
    lineHeight: 18,
    marginBottom: 12,
  },
  volunteerBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  volunteerBannerText: {
    flex: 1,
    fontSize: 12,
    color: '#92400E',
    lineHeight: 17,
  },
  boldText: {
    fontWeight: '700',
    color: '#78350F',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  chip: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipActive: {
    backgroundColor: '#EBF4EF',
    borderColor: '#163E2B',
  },
  chipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#374151',
  },
  chipTextActive: {
    color: '#163E2B',
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: '#111827',
    minHeight: 82,
    marginBottom: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#374151',
  },
  confirmBtn: {
    flex: 1.4,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#163E2B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
