
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useRouter } from 'expo-router';

export default function CatalogoScreen() {
  const router = useRouter();

  function proximamente(seccion: string) {
    Alert.alert(
      seccion,
      'Esta función se incorporará en las siguientes etapas de desarrollo.'
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.logo}>CasAzul</Text>
        <Text style={styles.subtitle}>
          Sistema de préstamos
        </Text>
      </View>

      <View style={styles.welcome}>
        <Text style={styles.welcomeTitle}>
          Bienvenido a CasAzul
        </Text>

        <Text style={styles.welcomeText}>
          Consulta los materiales y equipos disponibles
          para tus clases.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>
        ¿Qué deseas hacer?
      </Text>

      <View style={styles.grid}>
        <Pressable
          style={styles.card}
          onPress={() => router.push('/inventario')}
        >
          <Text style={styles.cardIcon}>📦</Text>
          <Text style={styles.cardTitle}>
            Catálogo
          </Text>
          <Text style={styles.cardText}>
            Consultar utilería
          </Text>
        </Pressable>

        <Pressable
          style={styles.card}
          onPress={() => router.push('/escanear')}
        >
          <Text style={styles.cardIcon}>📱</Text>
          <Text style={styles.cardTitle}>
            Escanear QR
          </Text>
          <Text style={styles.cardText}>
            Solicitar préstamo
          </Text>
        </Pressable>

        <Pressable
          style={styles.card}
          onPress={() => router.push('/prueba-seguridad')}
        >
          <Text style={styles.cardIcon}>📋</Text>
          <Text style={styles.cardTitle}>
            Mis préstamos
          </Text>
          <Text style={styles.cardText}>
            Consultar entregas
          </Text>
        </Pressable>

        <Pressable
          style={styles.card}
          onPress={() => router.push('/admin-demo')}
        >
          <Text style={styles.cardIcon}>🕘</Text>
          <Text style={styles.cardTitle}>
            Historial
          </Text>
          <Text style={styles.cardText}>
            Ver movimientos
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.logoutButton}
        onPress={() => router.replace('/')}
      >
        <Text style={styles.logoutText}>
          Volver al inicio
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
  },

  content: {
    padding: 24,
    paddingTop: 55,
    paddingBottom: 50,
  },

  header: {
    marginBottom: 28,
  },

  logo: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#0752A3',
  },

  subtitle: {
    color: '#526C88',
    fontSize: 14,
    marginTop: 4,
  },

  welcome: {
    backgroundColor: '#0752A3',
    borderRadius: 18,
    padding: 24,
    marginBottom: 28,
  },

  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  welcomeText: {
    color: '#E0EDFF',
    fontSize: 15,
    lineHeight: 23,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#073B78',
    marginBottom: 18,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  card: {
    backgroundColor: '#FFFFFF',
    width: '48%',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    minHeight: 145,
    elevation: 2,
  },

  cardIcon: {
    fontSize: 29,
    marginBottom: 15,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#073B78',
    marginBottom: 7,
  },

  cardText: {
    fontSize: 12,
    color: '#66788C',
  },

  logoutButton: {
    borderWidth: 1,
    borderColor: '#0752A3',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },

  logoutText: {
    color: '#0752A3',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
