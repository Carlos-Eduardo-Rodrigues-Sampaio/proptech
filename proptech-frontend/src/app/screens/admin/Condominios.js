import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Button, AppInput, AppSelect, AppModal, ConfirmDialog,
  Spinner, EmptyState, Toast,
} from '../../components/ui';
import { COLORS, RADIUS, SPACING, SHADOW } from '../../theme';

const STORAGE_KEY = 'proptech_condominios';

async function getCondominios() {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

async function saveCondominios(list) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

const STATUS_OPTIONS = [
  { value: 'ATIVO', label: 'Ativo' },
  { value: 'INATIVO', label: 'Inativo' },
];

function CondForm({ initial, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    nome: initial?.nome || '',
    cnpj: initial?.cnpj || '',
    endereco: initial?.endereco || '',
    status: initial?.status || 'ATIVO',
  });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Obrigatório';
    if (!form.cnpj.trim()) e.cnpj = 'Obrigatório';
    if (!form.endereco.trim()) e.endereco = 'Obrigatório';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <View style={{ padding: SPACING.xxl, gap: SPACING.md }}>
      <AppInput label="Nome do Condomínio" iconName="business-outline" value={form.nome} onChangeText={v => set('nome', v)} error={errors.nome} />
      <AppInput label="CNPJ" value={form.cnpj} onChangeText={v => set('cnpj', v)} keyboardType="numeric" placeholder="00.000.000/0000-00" error={errors.cnpj} />
      <AppInput label="Endereço" iconName="location-outline" value={form.endereco} onChangeText={v => set('endereco', v)} error={errors.endereco} />
      <AppSelect label="Status" options={STATUS_OPTIONS} value={form.status} onChange={v => set('status', v)} />
      <View style={{ flexDirection: 'row', gap: 10, marginTop: SPACING.sm }}>
        <Button variant="ghost" onPress={onClose} style={{ flex: 1 }}>Cancelar</Button>
        <Button variant="primary" onPress={() => validate() && onSave(form)} loading={loading} style={{ flex: 1 }}>
          {initial?.id ? 'Salvar' : 'Criar'}
        </Button>
      </View>
    </View>
  );
}

function CondCard({ cond, onEdit, onDelete }) {
  const isAtivo = cond.status === 'ATIVO';
  return (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <View style={[styles.cardIcon, { backgroundColor: isAtivo ? COLORS.purplePale : COLORS.grayBg }]}>
          <Ionicons name="business-outline" size={22} color={isAtivo ? COLORS.purpleMain : COLORS.textMuted} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardName}>{cond.nome}</Text>
          <Text style={styles.cardCnpj}>{cond.cnpj}</Text>
          {cond.endereco ? <Text style={styles.cardEndereco} numberOfLines={1}>{cond.endereco}</Text> : null}
        </View>
        <View style={[styles.statusBadge, { backgroundColor: isAtivo ? '#e8f5e9' : '#fce4ec' }]}>
          <Text style={[styles.statusText, { color: isAtivo ? '#1b5e20' : '#880e4f' }]}>
            {isAtivo ? 'Ativo' : 'Inativo'}
          </Text>
        </View>
      </View>
      <View style={styles.cardActions}>
        <Button size="sm" variant="ghost" iconName="create-outline" onPress={() => onEdit(cond)}>Editar</Button>
        <Button size="sm" variant="danger" iconName="trash-outline" onPress={() => onDelete(cond)} />
      </View>
    </View>
  );
}

export default function AdminCondominios() {
  const [condominios, setCondominios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message: msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const load = async () => {
    const list = await getCondominios();
    setCondominios(list);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (dados) => {
    setSaving(true);
    try {
      const list = await getCondominios();
      if (editTarget?.id) {
        const idx = list.findIndex(c => c.id === editTarget.id);
        if (idx >= 0) list[idx] = { ...editTarget, ...dados };
      } else {
        list.push({ ...dados, id: Date.now() });
      }
      await saveCondominios(list);
      await load();
      setModal(null);
      setEditTarget(null);
      toast(editTarget?.id ? 'Condomínio atualizado!' : 'Condomínio criado!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const list = await getCondominios();
      await saveCondominios(list.filter(c => c.id !== deleteTarget.id));
      await load();
      setDeleteTarget(null);
      toast('Condomínio removido.');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.grayBg }} edges={['top']}>
      <Toast toasts={toasts} />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.pageTitle}>Condomínios</Text>
            <Text style={styles.pageCount}>{condominios.length} condomínio{condominios.length !== 1 ? 's' : ''}</Text>
          </View>
          <Button iconName="add" onPress={() => { setEditTarget(null); setModal('form'); }}>Novo</Button>
        </View>

        {loading ? (
          <Spinner />
        ) : condominios.length === 0 ? (
          <EmptyState
            iconName="business-outline"
            title="Nenhum condomínio cadastrado"
            action={<Button iconName="add" onPress={() => setModal('form')}>Cadastrar</Button>}
          />
        ) : (
          condominios.map(c => (
            <CondCard
              key={c.id}
              cond={c}
              onEdit={c => { setEditTarget(c); setModal('form'); }}
              onDelete={setDeleteTarget}
            />
          ))
        )}
      </ScrollView>

      <AppModal open={modal === 'form'} onClose={() => { setModal(null); setEditTarget(null); }} title={editTarget?.id ? 'Editar Condomínio' : 'Novo Condomínio'}>
        <CondForm
          initial={editTarget}
          onSave={handleSave}
          onClose={() => { setModal(null); setEditTarget(null); }}
          loading={saving}
        />
      </AppModal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Remover Condomínio"
        message={`Deseja remover "${deleteTarget?.nome}"?`}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: SPACING.lg, gap: SPACING.lg, paddingBottom: SPACING.xxxl },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  pageCount: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, gap: SPACING.md, ...SHADOW.md },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardIcon: { width: 48, height: 48, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  cardName: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  cardCnpj: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  cardEndereco: { fontSize: 12, color: COLORS.textMuted, marginTop: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: RADIUS.full, alignSelf: 'flex-start' },
  statusText: { fontSize: 12, fontWeight: '700' },
  cardActions: { flexDirection: 'row', gap: 6 },
});
