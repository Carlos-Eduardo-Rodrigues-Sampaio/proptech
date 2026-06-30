import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

import Login from '../screens/auth/Login';
import Cadastro from '../screens/auth/Cadastro';
import MoradorHome from '../screens/morador/Home';
import MoradorChamados from '../screens/morador/Chamado';
import AdminDashboard from '../screens/admin/DashBoard';
import AdminChamados from '../screens/admin/Chamado';
import AdminUsuarios from '../screens/admin/Usuarios';
import AdminOrdens from '../screens/admin/OrdensServico';
import AdminCondominios from '../screens/admin/Condominios';
import AdminPerfil from '../screens/admin/Perfil';

const AuthStack = createNativeStackNavigator();
const MoradorTab = createBottomTabNavigator();
const AdminTab = createBottomTabNavigator();

function MoradorTabs() {
  return (
    <MoradorTab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.purpleMain,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: { paddingBottom: 4 },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Início: focused ? 'home' : 'home-outline',
            Chamados: focused ? 'alert-circle' : 'alert-circle-outline',
            Perfil: focused ? 'person' : 'person-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <MoradorTab.Screen name="Início" component={MoradorHome} />
      <MoradorTab.Screen name="Chamados" component={MoradorChamados} />
      <MoradorTab.Screen name="Perfil" component={AdminPerfil} />
    </MoradorTab.Navigator>
  );
}

function AdminTabs() {
  return (
    <AdminTab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.purpleMain,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: { paddingBottom: 4 },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Dashboard: focused ? 'grid' : 'grid-outline',
            Chamados: focused ? 'alert-circle' : 'alert-circle-outline',
            Usuários: focused ? 'people' : 'people-outline',
            Ordens: focused ? 'clipboard' : 'clipboard-outline',
            Perfil: focused ? 'person' : 'person-outline',
          };
          return <Ionicons name={icons[route.name] || 'ellipse-outline'} size={size} color={color} />;
        },
      })}
    >
      <AdminTab.Screen name="Dashboard" component={AdminDashboard} />
      <AdminTab.Screen name="Chamados" component={AdminChamados} />
      <AdminTab.Screen name="Usuários" component={AdminUsuarios} />
      <AdminTab.Screen name="Ordens" component={AdminOrdens} />
      <AdminTab.Screen name="Perfil" component={AdminPerfil} />
    </AdminTab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.purpleMain} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <AuthStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        {!user ? (
          <>
            <AuthStack.Screen name="Login" component={Login} />
            <AuthStack.Screen name="Cadastro" component={Cadastro} />
          </>
        ) : user.role === 'ADMIN' ? (
          <AuthStack.Screen name="AdminApp" component={AdminTabs} />
        ) : (
          <AuthStack.Screen name="MoradorApp" component={MoradorTabs} />
        )}
      </AuthStack.Navigator>
    </NavigationContainer>
  );
}
