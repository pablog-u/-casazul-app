
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    useLocalSearchParams,
    useRouter,
} from 'expo-router';

export default function DetalleScreen() {
  const router = useRouter();

  const { id, nombre, unidades } =
    useLocalSearchParams<{
      id: string;
      nombre: string;
      unidades: string;
    }>();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>
        Detalle del material
      </Text>

      <View style={styles.card}>
        <Text style={styles.icon}>📦</Text>

        <Text style={styles.name}>
          {nombre || 'Material'}
        </Text>

        <Text style={styles.code}>
          Código: {id || 'Sin código'}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.label}>
          Unidades registradas
        </Text>

        <Text style={styles.units}>
          {unidades ?? 'Sin información'}
        </Text>

        <Text style={styles.description}>
          Cantidad registrada en el inventario
          de Firebase.
        </Text>
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>
          Información de préstamo
        </Text>

        <Text style={styles.noticeText}>
          La disponibilidad para préstamo
          se incorporará posteriormente.
        </Text>

        <Text style={styles.noticeText}>
          Los préstamos deberán realizarse
          dentro de las instalaciones de CasAzul.
        </Text>
      </View>

      <Pressable
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backText}>
          Volver al catálogo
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
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0752A3',
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    elevation: 3,
  },
  icon: {
    fontSize: 55,
    marginBottom: 15,
  },
  name: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#073B78',
    textAlign: 'center',
  },
  code: {
    fontSize: 15,
    color: '#66788C',
    marginTop: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#DFE7F1',
    width: '100%',
    marginVertical: 25,
  },
  label: {
    fontSize: 16,
    color: '#526C88',
  },
  units: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0752A3',
    marginTop: 10,
  },
  description: {
    fontSize: 13,
    color: '#66788C',
    textAlign: 'center',
    marginTop: 8,
  },
  notice: {
    backgroundColor: '#E7F0FB',
    borderRadius: 16,
    padding: 20,
    marginTop: 25,
  },
  noticeTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#073B78',
    marginBottom: 12,
  },
  noticeText: {
    fontSize: 14,
    color: '#526C88',
    lineHeight: 22,
    marginBottom: 8,
  },
  backButton: {
    borderWidth: 1,
    borderColor: '#0752A3',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 25,
  },
  backText: {
    color: '#0752A3',
    fontWeight: 'bold',
  },
});
