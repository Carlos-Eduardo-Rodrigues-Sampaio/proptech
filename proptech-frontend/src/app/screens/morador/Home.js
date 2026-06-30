import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { chamadoService, formatDate, getStatusInfo } from '../../services/DataService';
import { Avatar, StatusBadge, Spinner } from '../../components/ui';
import { COLORS, RADIUS, SPACING, SHADOW } from '../../theme';

const MENU_ITEMS = [
  { iconName: 'person-outline', label: 'Perfil', tab: 'Perfil', color: COLORS.purpleMain, bg: COLORS.purplePale },
  { iconName: 'alert-circle-outline', label: 'Chamados', tab: 'Chamados', color: '#1565c0', bg: '#e3f2fd' },
  { iconName: 'add-circle-outline', label: 'Novo Chamado', tab: 'Chamados', openNovo: true, color: '#1b5e20', bg: '#e8f5e9' },
  { iconName: 'checkmark-circle-outline', label: 'Concluídos', tab: 'Chamados', color: '#1b5e20', bg: '#e8f5e9' },
  { iconName: 'time-outline', label: 'Em Andamento', tab: 'Chamados', color: '#e65100', bg: '#fff3e0' },
  { iconName: 'document-text-outline', label: 'Histórico', tab: 'Chamados', color: COLORS.textSecondary, bg: COLORS.grayBg },
];

export default function MoradorHome() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [chamados, setChamados] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chamadoService.listar({ moradorId: user?.id }).then(list => {
      setChamados(list);
      setLoading(false);
    });
  }, [user]);

  const abertos = chamados.filter(c => c.status === 'ABERTO').length;
  const andamento = chamados.filter(c => c.status === 'EM_ANDAMENTO').length;
  const concluidos = chamados.filter(c => c.status === 'CONCLUIDO').length;
  const recentes = chamados.slice(0, 3);

  const hora = new Date().getHours();
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.grayBg }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        {/* Header card */}
        <View style={styles.headerCard}>
          <View style={styles.headerCircle} />
          <View style={{ flex: 1 }}>
            <Text style={styles.greetSmall}>{saudacao},</Text>
            <Text style={styles.greetName}>{user?.nome?.split(' ')[0]}!</Text>
            <Text style={styles.greetSub}>Gestor de Manutenção de Condomínios</Text>
          </View>
          <Avatar nome={user?.nome} size={56} style={{ borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)' }} />
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Abertos', value: abertos, color: '#e65100', bg: '#fff3e0' },
            { label: 'Andamento', value: andamento, color: '#1565c0', bg: '#e3f2fd' },
            { label: 'Concluídos', value: concluidos, color: '#1b5e20', bg: '#e8f5e9' },
          ].map(s => (
            <View key={s.label} style={[styles.statCard, { backgroundColor: s.bg }]}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: s.color }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Menu */}
        <Text style={styles.sectionTitle}>Menu</Text>
        <View style={styles.menuGrid}>
          {MENU_ITEMS.map(item => (
            <TouchableOpacity
              key={item.label}
              style={styles.menuItem}
              onPress={() => navigation.navigate(item.tab)}
              activeOpacity={0.8}
            >
              <View style={styles.menuItemInner}>
                <Ionicons name={item.iconName} size={26} color="#fff" />
                <Text style={styles.menuLabel}>{item.label}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recentes */}
        <View style={styles.recentCard}>
          <View style={styles.recentHeader}>
            <Text style={styles.recentTitle}>Meus Chamados Recentes</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Chamados')}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Text style={styles.verTodos}>Ver todos</Text>
                <Ionicons name="arrow-forward" size={13} color={COLORS.purpleMain} />
              </View>
            </TouchableOpacity>
          </View>

          {loading ? (
            <Spinner />
          ) : recentes.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="alert-circle-outline" size={36} color={COLORS.purpleLight} style={{ opacity: 0.4 }} />
              <Text style={styles.emptyText}>Você não tem chamados ainda.</Text>
              <TouchableOpacity
                style={styles.btnAbrir}
                onPress={() => navigation.navigate('Chamados')}
              >
                <Text style={styles.btnAbrirText}>Abrir Chamado</Text>
              </TouchableOpacity>
            </View>
          ) : (
            recentes.map((c, i) => {
              const info = getStatusInfo(c.status);
              return (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.recentRow, i < recentes.length - 1 && styles.recentBorder]}
                  onPress={() => navigation.navigate('Chamados')}
                  activeOpacity={0.7}
                >
                  <View style={[styles.recentIcon, { backgroundColor: info.bg }]}>
                    <Ionicons name="alert-circle-outline" size={16} color={info.color} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.recentItemTitle} numberOfLines={1}>{c.titulo}</Text>
                    <Text style={styles.recentDate}>{formatDate(c.criadoEm)}</Text>
                  </View>
                  <StatusBadge status={c.status} />
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    gap: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  headerCard: {
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.purpleDark,
    ...SHADOW.lg,
  },
  headerCircle: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  greetSmall: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
  },
  greetName: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  greetSub: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOW.sm,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  menuItem: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOW.md,
  },
  menuItemInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.purpleMedium,
  },
  menuLabel: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 14,
  },
  recentCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOW.md,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  recentTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  verTodos: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.purpleMain,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: SPACING.xxxl,
    gap: 12,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  btnAbrir: {
    backgroundColor: COLORS.purpleMain,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 10,
  },
  btnAbrirText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: SPACING.md + 1,
    paddingHorizontal: SPACING.lg,
  },
  recentBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  recentIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  recentDate: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 1,
  },
});
