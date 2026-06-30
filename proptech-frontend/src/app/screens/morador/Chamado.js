import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import {
  chamadoService, TIPOS_CHAMADO, PRIORIDADES, STATUS_CHAMADO,
  formatDate, getStatusInfo, getTipoLabel,
} from '../../services/DataService';
import {
  Button, AppInput, AppSelect, AppTextarea, AppModal,
  ConfirmDialog, StatusBadge, PrioridadeBadge, Spinner,
  EmptyState, Toast,
} from '../../components/ui';
import { COLORS, RADIUS, SPACING, SHADOW } from '../../theme';

function NovoChamadoForm({ onSave, onClose, loading }) {
  const [form, setForm] = useState({ titulo: '', descricao: '', tipo: '', prioridade: 'MEDIA' });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.titulo.trim()) e.titulo = 'Informe o título';
    if (!form.descricao.trim()) e.descricao = 'Descreva o problema';
    if (!form.tipo) e.tipo = 'Selecione o tipo';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <View style={{ padding: SPACING.xxl, gap: SPACING.md }}>
      <AppInput
        label="Título do chamado"
        value={form.titulo}
        onChangeText={v => set('titulo', v)}
        error={errors.titulo}
        placeholder="Ex: Vazamento na cozinha..."
      />
      <AppSelect
        label="Tipo do problema"
        options={TIPOS_CHAMADO}
        value={form.tipo}
        onChange={v => set('tipo', v)}
        error={errors.tipo}
      />
      <AppSelect
        label="Prioridade"
        options={PRIORIDADES}
        value={form.prioridade}
        onChange={v => set('prioridade', v)}
      />
      <AppTextarea
        label="Descrição detalhada"
        value={form.descricao}
        onChangeText={v => set('descricao', v)}
        error={errors.descricao}
        rows={4}
        placeholder="Descreva o problema com o máximo de detalhes..."
      />
      <View style={{ flexDirection: 'row', gap: 10, marginTop: SPACING.sm }}>
        <Button variant="ghost" onPress={onClose} style={{ flex: 1 }}>Cancelar</Button>
        <Button
          variant="primary"
          onPress={() => validate() && onSave(form)}
          loading={loading}
          iconName="add"
          style={{ flex: 1 }}
        >
          Abrir Chamado
        </Button>
      </View>
    </View>
  );
}

function ChamadoCard({ chamado, onView, onDelete }) {
  const info = getStatusInfo(chamado.status);
  return (
    <View style={styles.card}>
      <View style={[styles.cardAccent, { backgroundColor: info.color }]} />
      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle} numberOfLines={2}>{chamado.titulo}</Text>
          <StatusBadge status={chamado.status} />
        </View>
        <Text style={styles.cardDesc} numberOfLines={2}>{chamado.descricao}</Text>
        <View style={styles.cardBadges}>
          <PrioridadeBadge prioridade={chamado.prioridade} />
          <View style={styles.tipoBadge}>
            <Text style={styles.tipoBadgeText}>{getTipoLabel(chamado.tipo)}</Text>
          </View>
        </View>
        <View style={styles.cardFooter}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="time-outline" size={12} color={COLORS.textMuted} />
            <Text style={styles.cardDate}>{formatDate(chamado.criadoEm)}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Button size="sm" variant="secondary" iconName="eye-outline" onPress={() => onView(chamado)}>
              Detalhes
            </Button>
            {chamado.status === 'ABERTO' && (
              <Button size="sm" variant="danger" iconName="trash-outline" onPress={() => onDelete(chamado)} />
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

function ChamadoDetailModal({ chamado, open, onClose }) {
  if (!chamado) return null;
  return (
    <AppModal open={open} onClose={onClose} title={`Chamado #${chamado.id}`}>
      <View style={{ padding: SPACING.xxl, gap: SPACING.lg }}>
        <View>
          <Text style={styles.detailTitle}>{chamado.titulo}</Text>
          <Text style={styles.detailDesc}>{chamado.descricao}</Text>
        </View>
        <View style={styles.detailGrid}>
          {[
            { label: 'Status', node: <StatusBadge status={chamado.status} /> },
            { label: 'Prioridade', node: <PrioridadeBadge prioridade={chamado.prioridade} /> },
            { label: 'Tipo', node: <Text style={styles.detailValue}>{getTipoLabel(chamado.tipo)}</Text> },
            { label: 'Aberto em', node: <Text style={styles.detailValue}>{formatDate(chamado.criadoEm)}</Text> },
          ].map(({ label, node }) => (
            <View key={label} style={styles.detailItem}>
              <Text style={styles.detailLabel}>{label}</Text>
              {node}
            </View>
          ))}
        </View>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: SPACING.md }}>
            <Ionicons name="refresh-outline" size={14} color={COLORS.purpleMain} />
            <Text style={styles.histTitle}>Histórico de Status</Text>
          </View>
          {[...chamado.historico].reverse().map((h, i) => {
            const info = getStatusInfo(h.status);
            return (
              <View key={i} style={[styles.histItem, { borderLeftColor: info.color, backgroundColor: info.bg + '55' }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <StatusBadge status={h.status} />
                  <Text style={{ fontSize: 11, color: COLORS.textMuted }}>{formatDate(h.data)}</Text>
                </View>
                {h.obs ? <Text style={styles.histObs}>{h.obs}</Text> : null}
              </View>
            );
          })}
        </View>
      </View>
    </AppModal>
  );
}

export default function MoradorChamados() {
  const { user } = useAuth();
  const [chamados, setChamados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalNovo, setModalNovo] = useState(false);
  const [viewChamado, setViewChamado] = useState(null);
  const [deleteChamado, setDeleteChamado] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message: msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const load = async () => {
    const list = await chamadoService.listar({ moradorId: user?.id });
    setChamados(list);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const filtered = chamados.filter(c => !filterStatus || c.status === filterStatus);

  const handleCreate = async (dados) => {
    setSaving(true);
    try {
      await chamadoService.criar({ ...dados, moradorId: user.id, condominioId: user.condominioId || 1 });
      await load();
      setModalNovo(false);
      toast('Chamado aberto com sucesso!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await chamadoService.deletar(deleteChamado.id);
      await load();
      setDeleteChamado(null);
      toast('Chamado cancelado.');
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
        {/* Top */}
        <View style={styles.topRow}>
          <View>
            <Text style={styles.pageTitle}>Meus Chamados</Text>
            <Text style={styles.pageCount}>{filtered.length} chamado{filtered.length !== 1 ? 's' : ''}</Text>
          </View>
          <Button iconName="add" onPress={() => setModalNovo(true)}>Novo</Button>
        </View>

        {/* Filtros */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {[{ value: '', label: `Todos (${chamados.length})` }, ...STATUS_CHAMADO.map(s => ({
            value: s.value,
            label: `${s.label} (${chamados.filter(c => c.status === s.value).length})`,
            color: s.color,
          }))].map(tab => {
            const active = filterStatus === tab.value;
            return (
              <TouchableOpacity
                key={tab.value}
                onPress={() => setFilterStatus(tab.value === filterStatus && tab.value !== '' ? '' : tab.value)}
                style={[
                  styles.filterTab,
                  active && { backgroundColor: tab.color || COLORS.purpleMain },
                ]}
              >
                <Text style={[styles.filterTabText, active && { color: '#fff' }]}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Lista */}
        {loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <EmptyState
            iconName="alert-circle-outline"
            title={filterStatus ? 'Nenhum chamado com esse status' : 'Você não tem chamados'}
            description={!filterStatus ? 'Abra um chamado para reportar problemas no seu condomínio.' : undefined}
            action={!filterStatus && (
              <Button iconName="add" onPress={() => setModalNovo(true)}>Abrir Chamado</Button>
            )}
          />
        ) : (
          filtered.map(c => (
            <ChamadoCard
              key={c.id}
              chamado={c}
              onView={setViewChamado}
              onDelete={setDeleteChamado}
            />
          ))
        )}
      </ScrollView>

      <AppModal open={modalNovo} onClose={() => setModalNovo(false)} title="Abrir Novo Chamado">
        <NovoChamadoForm
          onSave={handleCreate}
          onClose={() => setModalNovo(false)}
          loading={saving}
        />
      </AppModal>

      <ChamadoDetailModal
        chamado={viewChamado}
        open={!!viewChamado}
        onClose={() => setViewChamado(null)}
      />

      <ConfirmDialog
        open={!!deleteChamado}
        onClose={() => setDeleteChamado(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Cancelar Chamado"
        message={`Deseja cancelar o chamado "${deleteChamado?.titulo}"?`}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    gap: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  pageCount: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  filterScroll: {
    flexGrow: 0,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    marginRight: 8,
    ...SHADOW.sm,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    whiteSpace: 'nowrap',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOW.md,
  },
  cardAccent: {
    height: 4,
  },
  cardBody: {
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
    flex: 1,
    lineHeight: 20,
  },
  cardDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  cardBadges: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  tipoBadge: {
    backgroundColor: COLORS.grayBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  tipoBadgeText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  cardDate: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  detailTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  detailDesc: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  detailItem: {
    backgroundColor: COLORS.grayBg,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    width: '47%',
  },
  detailLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  histTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  histItem: {
    borderRadius: RADIUS.md,
    borderLeftWidth: 3,
    padding: SPACING.md,
    marginBottom: 8,
  },
  histObs: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
});
