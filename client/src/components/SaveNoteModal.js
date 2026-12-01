// client/src/components/SaveNoteModal.js
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';

export default function SaveNoteModal({
  visible,
  onClose,
  onConfirmSave,
  onError, // 👈 New prop to pass validation errors up to parent screen
  initialValues = {},
  existingCategories = [],
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');

  // Pre-fill fields when creating or editing a note
  useEffect(() => {
    if (visible) {
      setTitle(initialValues.title || '');
      setCategory(
        initialValues.category &&
        initialValues.category !== 'Uncategorized'
          ? initialValues.category
          : ''
      );
    }
  }, [visible, initialValues]);

  const isEditing = !!initialValues?.id;

  const handleSave = () => {
    if (!title.trim()) {
      // Use parent custom error handler instead of native alert()
      if (onError) {
        onError('Missing Title', 'Please enter a name for your note before saving.');
      } else {
        alert('Please enter a title for your note.');
      }
      return;
    }

    onConfirmSave({
      title: title.trim(),
      category: category.trim() ? category.trim() : 'Uncategorized',
    });

    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.modalTitle}>
              {isEditing ? 'Update Note' : 'Save Note'}
            </Text>

            <Text style={styles.modalSubtitle}>
              {isEditing
                ? 'Make changes to your note details.'
                : 'Give your note a name and organize it.'}
            </Text>
          </View>

          {/* Note Name */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Note Name</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter note name"
              placeholderTextColor="#64748B"
              value={title}
              onChangeText={setTitle}
              selectionColor="#818CF8"
            />
          </View>

          {/* Category */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Category</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter or select a category"
              placeholderTextColor="#64748B"
              value={category}
              onChangeText={setCategory}
              selectionColor="#818CF8"
            />
          </View>

          {/* Existing Category Chips */}
          {existingCategories.length > 0 && (
            <View style={styles.chipsContainer}>
              <View style={styles.chipsHeader}>
                <Text style={styles.fieldLabel}>
                  Suggested Categories
                </Text>
                <Text style={styles.optionalText}>
                  Tap to select
                </Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsScroll}
                keyboardShouldPersistTaps="handled"
              >
                {existingCategories.map((cat) => {
                  const isSelected = category.trim() === cat;

                  return (
                    <TouchableOpacity
                      key={cat}
                      activeOpacity={0.75}
                      style={[
                        styles.chip,
                        isSelected && styles.activeChip,
                      ]}
                      onPress={() => setCategory(cat)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          isSelected && styles.activeChipText,
                        ]}
                      >
                        {isSelected ? '✓ ' : ''}
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.button, styles.saveButton]}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>
                {isEditing ? 'Update Note' : 'Save Note'}
              </Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  modalContent: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#111827',
    borderRadius: 22,
    padding: 24,
    borderWidth: 1,
    borderColor: '#293548',
    elevation: 15,
  },
  header: {
    alignItems: 'center',
    marginBottom: 26,
  },
  modalTitle: {
    fontSize: 23,
    fontWeight: '700',
    color: '#F8FAFC',
    letterSpacing: 0.3,
    marginBottom: 7,
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
  },
  fieldContainer: {
    marginBottom: 19,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E2E8F0',
    marginBottom: 9,
  },
  input: {
    height: 52,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 11,
    paddingHorizontal: 15,
    color: '#F8FAFC',
    fontSize: 14,
  },
  chipsContainer: {
    marginTop: 2,
    marginBottom: 25,
  },
  chipsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionalText: {
    fontSize: 11,
    color: '#64748B',
  },
  chipsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingRight: 5,
  },
  chip: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 9,
    paddingHorizontal: 15,
    paddingVertical: 9,
    minHeight: 36,
    justifyContent: 'center',
  },
  activeChip: {
    backgroundColor: '#312E81',
    borderColor: '#818CF8',
  },
  chipText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '500',
  },
  activeChipText: {
    color: '#C7D2FE',
    fontWeight: '700',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 5,
  },
  button: {
    flex: 1,
    height: 49,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#293548',
    borderWidth: 1,
    borderColor: '#475569',
  },
  saveButton: {
    backgroundColor: '#6366F1',
    borderWidth: 1,
    borderColor: '#818CF8',
    elevation: 3,
  },
  cancelButtonText: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});