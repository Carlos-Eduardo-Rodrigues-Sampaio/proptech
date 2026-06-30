import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ordemServicoService, chamadoService, formatDate,
} from '../../services/DataService';
import {
  Button, AppInput, AppSelect, AppTextarea, AppModal,
  ConfirmDialog, Spinner, EmptyState, Toast,
} from '../../components/ui';
import { COLORS, RADIUS, SPACING, SHADOW } from '../../theme';

const OS_STATUS = [
  { value: 'PENDENTE', label: 'Pendente', bg: '#fff3e0', color: '#e65100' },
  { value: 'EM_EXECUCAO', label: 'Em Execução', bg: '#e3f2fd', color: '#1565c0' },
  { value: 'CONCLUIDA', label: 'Concluída', bg: '#e8f5e9', color: '#1b5e20' },
  { value: 'CANCELADA', label: 'Cancelada', bg: '#fce4ec', color: '#880e4f' },
];

function OSStatusBadge({ status }) {
  const s = OS_STATUS.find(x => x.value === status) || OS_STATUS[0];
  return (
    <View style={[styles.osBadge, { backgroundColor: s.bg }]}>
      <Text style={[styles.osBadgeText, { color: s.color }]}>{s.label}</Text>
    </View>
  );
}

function OSForm({ initial, chamados, onSave, onClose, loading }) {
  const isEdit = !!initial?.id;
  const [form, setForm] = useState({
    chamadoId: String(initial?.chamadoId || ''),
    descricao: initial?.descricao || '',
    responsavel: initial?.responsavel || '',
    status: initial?.status || 'PENDENTE',
    previsaoConclusao: initial?.previsaoConclusao || '',
  });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.chamadoId) e.chamadoId = 'Selecione o chamado';
    if (!form.descricao.trim()) e.descricao = 'Obrigatório';
    if (!form.responsavel.trim()) e.responsavel = 'Obrigatório';
    if (!form.previsaoConclusao) e.previsaoConclusao = 'Obrigatório';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const chamadosOpts = chamados
    .filter(c => !isEdit ? c.status === 'ABERTO' || c.status === 'EM_ANDAMENTO' : true)
    .map(c => ({ value: String(c.id), label: `#${c.id} - ${c.titulo}` }));

  return (
    <View style={{ padding: SPACING.xxl, gap: SPACING.md }}>
      <AppSelect
        label="Chamado vinculado"
        options={chamadosOpts}
        value={form.chamadoId}
        onChange={v => set('chamadoId', v)}
        error={errors.chamadoId}
        disabled={isEdit}
      />
      <AppTextarea
        label="Descrição do serviço"
        value={form.descricao}
        onChangeText={v => set('descricao', v)}
        error={errors.descricao}
        rows={3}
        placeholder="Descreva o serviço a ser realizado..."
      />
      <AppInput
        label="Responsável"
        value={form.responsavel}
        onChangeText={v => set('responsavel', v)}
        error={errors.responsavel}
        placeholder="Nome do técnico ou empresa"
      />
      <AppInput
        label="Previsão de Conclusão"
        value={form.previsaoConclusao}
        onChangeText={v => set('previsaoConclusao', v)}
        error={errors.previsaoConclusao}
        placeholder="DD/MM/AAAA"
        keyboardType="numeric"
      />
      {isEdit && (
        <AppSelect
          label="Status"
          options={OS_STATUS}
          value={form.status}
          onChange={v => set('status', v)}
        />
      )}
      <View style={{ flexDirection: 'row', gap: 10, marginTop: SPACING.sm }}>
        <Button variant="ghost" onPress={onClose} style={{ flex: 1 }}>Cancelar</Button>
        <Button
          variant="primary"
          onPress={() => validate() && onSave({ ...form, chamadoId: parseInt(form.chamadoId) })}
          loading={loading}
          style={{ flex: 1 }}
        >
          {isEdit ? 'Salvar' : 'Criar OS'}
        </Button>
      </View>
    </View>
  );
}

function OSCard({ ordem, chamado, onEdit, onDelete }) {
  const info = OS_STATUS.find(s => s.value === ordem.status) || OS_STATUS[0];
  return (
    <View style={styles.card}>
      <View style={[styles.cardAccent, { backgroundColor: info.color }]} />
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text style={styles.cardId}>OS #{ordem.id}</Text>
          <OSStatusBadge status={ordem.status} />
        </View>
        {chamado && (
          <Text style={styles.cardChamado} numberOfLines={1}>
            <Ionicons name="alert-circle-outline" size={12} color={COLORS.textMuted} /> {chamado.titulo}
          </Text>
        )}
        <Text style={styles.cardDesc} numberOfLines={2}>{ordem.descricao}</Text>
        <View style={styles.cardMeta}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="person-outline" size={12} color={COLORS.textMuted} />
            <Text style={styles.cardMetaText}>{ordem.responsavel}</Text>
          </View>
          {ordem.previsaoConclusao && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="calendar-outline" size={12} color={COLORS.textMuted} />
              <Text style={styles.cardMetaText}>
                {new Date(ordem.previsaoConclusao + 'T00:00:00').toLocaleDateString('pt-BR')}
              </Text>
            </View>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
          <Button size="sm" variant="ghost" iconName="create-outline" onPress={() => onEdit(ordem)}>Editar</Button>
          <Button size="sm" variant="danger" iconName="trash-outline" onPress={() => onDelete(ordem)} />
        </View>
      </View>
    </View>
  );
}

export default function AdminOrdens() {
  const [ordens, setOrdens] = useState([]);
  const [chamados, setChamados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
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

  const load = useCallback(async () => {
    const [o, c] = await Promise.all([ordemServicoService.listar(), chamadoService.listar()]);
    setOrdens(o);
    setChamados(c);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = ordens.filter(o => {
    const chamado = chamados.find(c => c.id === o.chamadoId);
    return !search ||
      o.responsavel.toLowerCase().includes(search.toLowerCase()) ||
      chamado?.titulo.toLowerCase().includes(search.toLowerCase());
  });

  const handleCreate = async (dados) => {
    setSaving(true);
    try {
      await ordemServicoService.criar(dados);
      await load();
      setModal(null);
      toast('Ordem de serviço criada!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (dados) => {
    setSaving(true);
    try {
      await ordemServicoService.atualizar(editTarget.id, dados);
      await load();
      setModal(null);
      setEditTarget(null);
      toast('OS atualizada!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await ordemServicoService.deletar(deleteTarget.id);
      await load();
      setDeleteTarget(null);
      toast('OS removida.');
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
            <Text style={styles.pageTitle}>Ordens de Serviço</Text>
            <Text style={styles.pageCount}>{filtered.length} OS encontrada{filtered.length !== 1 ? 's' : ''}</Text>
          </View>
          <Button iconName="add" onPress={() => { setEditTarget(null); setModal('criar'); }}>Nova OS</Button>
        </View>

        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={16} color={COLORS.textMuted} style={{ marginRight: 8 }} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar por responsável ou chamado..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
        </View>

        {loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <EmptyState
            iconName="clipboard-outline"
            title="Nenhuma OS encontrada"
            action={<Button iconName="add" onPress={() => setModal('criar')}>Criar primeira OS</Button>}
          />
        ) : (
          filtered.map(o => (
            <OSCard
              key={o.id}
              ordem={o}
              chamado={chamados.find(c => c.id === o.chamadoId)}
              onEdit={o => { setEditTarget(o); setModal('editar'); }}
              onDelete={setDeleteTarget}
            />
          ))
        )}
      </ScrollView>

      <AppModal open={modal !== null} onClose={() => { setModal(null); setEditTarget(null); }} title={modal === 'editar' ? 'Editar OS' : 'Nova Ordem de Serviço'}>
        <OSForm
          initial={editTarget}
          chamados={chamados}
          onSave={modal === 'editar' ? handleEdit : handleCreate}
          onClose={() => { setModal(null); setEditTarget(null); }}
          loading={saving}
        />
      </AppModal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Excluir Ordem de Serviço"
        message={`Deseja excluir a OS #${deleteTarget?.id}?`}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: SPACING.lg, gap: SPACING.lg, paddingBottom: SPACING.xxxl },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  pageCount: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.grayBorder,
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary, paddingVertical: 12 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, overflow: 'hidden', ...SHADOW.md },
  cardAccent: { height: 4 },
  cardBody: { padding: SPACING.lg, gap: SPACING.sm },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardId: { fontSize: 15, fontWeight: '800', color: COLORS.purpleMain },
  cardChamado: { fontSize: 13, color: COLORS.textMuted },
  cardDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  cardMeta: { flexDirection: 'row', gap: SPACING.lg, flexWrap: 'wrap' },
  cardMetaText: { fontSize: 12, color: COLORS.textMuted },
  osBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: RADIUS.full },
  osBadgeText: { fontSize: 12, fontWeight: '700' },
});
