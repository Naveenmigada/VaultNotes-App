
import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import SaveNoteModal from '../../components/SaveNoteModal';
import AppAlert from '../../components/appAlert';
import { createNoteApi, updateNoteApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const LINE_HEIGHT = 32;

export default function NoteEditorScreen({ navigation, route }) {
  const { token } = useAuth();

  const editingNote = route.params?.note || null;
  const existingCategories = route.params?.categories || [];

  const [content, setContent] = useState(
    editingNote?.content || editingNote?.data || ''
  );
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    type: 'success',
    title: '',
    message: '',
    onConfirm: null,
  });

  const [contentHeight, setContentHeight] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(500);

  const scrollRef = useRef(null);

  const pageHeight = Math.max(
    viewportHeight,
    contentHeight + LINE_HEIGHT
  );

  const totalLines = Math.ceil(pageHeight / LINE_HEIGHT) + 1;

  const showAlert = (type, title, message) => {
    setAlertConfig({
      visible: true,
      type,
      title,
      message,
      onConfirm: null,
    });
  };

  const handleConfirmSave = async ({ title, category }) => {
    if (saving) return;

    setSaving(true);

    try {
      const noteData = {
        title,
        category,
        content,
      };

      if (editingNote) {
        await updateNoteApi(editingNote.id, noteData, token);
      } else {
        await createNoteApi(noteData, token);
      }

        setIsModalVisible(false);

        navigation.popToTop();

        navigation.navigate('Dashboard', {
        refresh: true,
        successMessage: editingNote
            ? 'Note updated successfully!'
            : 'Note saved successfully!',
        });
    } catch (err) {
      showAlert(
        'error',
        'Save Failed',
        err.error || 'Failed to save note. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => navigation.goBack()}
          disabled={saving}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelIcon}>‹</Text>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerEyebrow}>VAULTNOTES</Text>
          <Text style={styles.headerTitle}>
            {editingNote ? 'Edit Note' : 'New Note'}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.saveBtn,
            (!content.trim() || saving) && styles.disabledBtn,
          ]}
          onPress={() => setIsModalVisible(true)}
          disabled={!content.trim() || saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.saveBtnText}>
              {editingNote ? 'Update' : 'Save'}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Editor */}
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.editorTopBar}>
          <View style={styles.editorIndicator} />
          <Text style={styles.editorLabel}>
            {editingNote ? 'EDITING YOUR NOTE' : 'YOUR NOTEBOOK'}
          </Text>
          <View style={styles.editorStatus}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Local editor</Text>
          </View>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onLayout={(event) => {
            setViewportHeight(event.nativeEvent.layout.height);
          }}
        >
          <View style={[styles.notebookPage, { height: pageHeight }]}>
            {/* Notebook lines */}
            <View
              pointerEvents="none"
              style={StyleSheet.absoluteFill}
            >
              {Array.from({ length: totalLines }, (_, index) => (
                <View
                  key={index}
                  style={[
                    styles.notebookLine,
                    { top: (index + 1) * LINE_HEIGHT },
                  ]}
                />
              ))}
            </View>

            {/* Left notebook margin */}
            <View
              pointerEvents="none"
              style={styles.notebookMargin}
            />

            {/* Text input */}
            <TextInput
              style={[styles.textInput, { height: pageHeight }]}
              placeholder="Start writing your thoughts..."
              placeholderTextColor="#64748B"
              multiline
              autoFocus
              scrollEnabled={false}
              value={content}
              onChangeText={setContent}
              onContentSizeChange={(event) => {
                const newHeight = event.nativeEvent.contentSize.height;
                setContentHeight(Math.max(viewportHeight, newHeight));
              }}
              textAlignVertical="top"
              underlineColorAndroid="transparent"
              selectionColor="#818CF8"
            />
          </View>
        </ScrollView>

        {/* Bottom editor hint */}
        <View style={styles.editorFooter}>
          <Text style={styles.footerText}>
            Your thoughts, securely organized.
          </Text>
          <Text style={styles.footerShortcut}>VAULTNOTES</Text>
        </View>
      </KeyboardAvoidingView>

      {/* Save / Update Modal */}
      <SaveNoteModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onConfirmSave={handleConfirmSave}
        onError={(title, msg) => showAlert('warning', title, msg)}
        initialValues={editingNote || { title: '', category: '' }}
        existingCategories={existingCategories}
      />

      {/* App Alert */}
      <AppAlert
        visible={alertConfig.visible}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={() =>
          setAlertConfig((prev) => ({
            ...prev,
            visible: false,
          }))
        }
        onConfirm={alertConfig.onConfirm}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 15,
    backgroundColor: '#111C31',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148,163,184,0.12)',
  },

  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 75,
    paddingVertical: 7,
  },

  cancelIcon: {
    color: '#A5B4FC',
    fontSize: 27,
    lineHeight: 29,
    marginRight: 3,
  },

  cancelText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '500',
  },

  headerCenter: {
    alignItems: 'center',
  },

  headerEyebrow: {
    color: '#818CF8',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 3,
  },

  headerTitle: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '700',
  },

  saveBtn: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 17,
    paddingVertical: 9,
    borderRadius: 11,
    minWidth: 68,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },

  disabledBtn: {
    backgroundColor: '#334155',
    shadowOpacity: 0,
    elevation: 0,
  },

  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  keyboardContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
  },

  editorTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 13,
  },

  editorIndicator: {
    width: 4,
    height: 15,
    borderRadius: 5,
    backgroundColor: '#818CF8',
    marginRight: 9,
  },

  editorLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },

  editorStatus: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(99,102,241,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.16)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#818CF8',
    marginRight: 6,
  },

  statusText: {
    color: '#A5B4FC',
    fontSize: 9,
    fontWeight: '600',
  },

  scrollView: {
    flex: 1,
    backgroundColor: '#0F172A',
  },

  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: 20,
  },

  notebookPage: {
    width: '100%',
    backgroundColor: '#17243A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.15)',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 3,
  },

  notebookLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(148,163,184,0.13)',
  },

  notebookMargin: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 38,
    width: 1,
    backgroundColor: 'rgba(248,113,113,0.18)',
  },

  textInput: {
    width: '100%',
    color: '#E2E8F0',
    fontSize: 16,
    lineHeight: LINE_HEIGHT,
    paddingHorizontal: 52,
    paddingTop: 0,
    paddingBottom: 0,
    includeFontPadding: false,
    backgroundColor: 'transparent',
  },

  editorFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148,163,184,0.10)',
    backgroundColor: '#111C31',
  },

  footerText: {
    color: '#64748B',
    fontSize: 10,
  },

  footerShortcut: {
    color: '#6366F1',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
});
