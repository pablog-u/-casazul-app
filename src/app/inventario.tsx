
import { useFocusEffect, useRouter } from 'expo-router';
import { signInAnonymously } from 'firebase/auth';
import { collection, getDocs } from 'firebase/firestore';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { auth, db } from '../services/firebase';

type Material = {
  id: string;
  codigo: string;
  nombre: string;
  unidades: number;
};

export default function InventarioScreen() {
  const router = useRouter();

  const [materiales, setMateriales] = useState<Material[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargarInventario = useCallback(async () => {
    setCargando(true);
    setError('');

    try {
      // Autenticación temporal del prototipo.
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }

      // Obtener los materiales almacenados en Firestore.
      const consulta = await getDocs(
        collection(db, 'inventario')
      );

      const lista: Material[] = consulta.docs.map((doc) => {
        const datos = doc.data();

        return {
          id: doc.id,
          codigo: String(datos.codigo ?? doc.id),
          nombre: String(datos.nombre ?? 'Sin nombre'),
          unidades: Number(datos.unidades ?? 0),
        };
      });

      // Ordenar por código de material.
      lista.sort((a, b) =>
        a.codigo.localeCompare(b.codigo)
      );

      setMateriales(lista);
    } catch (err: unknown) {
      const codigo =
        err && typeof err === 'object' && 'code' in err
          ? String(err.code)
          : 'desconocido';

      setError('Error al consultar Firestore: ' + codigo);
    } finally {
      setCargando(false);
    }
  }, []);

  // Actualizar el catálogo cada vez que se abre.
  useFocusEffect(
    useCallback(() => {
      void cargarInventario();
    }, [cargarInventario])
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>
        Catálogo de utilería
      </Text>

      <Text style={styles.subtitle}>
        Inventario registrado en CasAzul
      </Text>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          Información consultada desde Firebase.
          Las unidades registradas todavía no
          representan la disponibilidad para préstamo.
        </Text>
      </View>

      {cargando && (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color="#0752A3"
          />
          <Text style={styles.loadingText}>
            Consultando inventario...
          </Text>
        </View>
      )}

      {!!error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>
            {error}
          </Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => void cargarInventario()}
          >
            <Text style={styles.retryText}>
              Reintentar
            </Text>
          </Pressable>
        </View>
      )}

      {!cargando && !error && materiales.length === 0 && (
        <Text style={styles.emptyText}>
          No se encontraron materiales registrados.
        </Text>
      )}

      {!cargando && !error &&
        materiales.map((material) => (
          <Pressable
            key={material.id}
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: '/detalle',
                params: {
                  id: material.codigo,
                  nombre: material.nombre,
                  unidades: String(material.unidades),
                },
              })
            }
          >
            <Text style={styles.icon}>📦</Text>

            <View style={styles.info}>
              <Text style={styles.name}>
                {material.nombre}
              </Text>

              <Text style={styles.code}>
                Código: {material.codigo}
              </Text>

              <Text style={styles.units}>
                Unidades registradas: {material.unidades}
              </Text>
            </View>
          </Pressable>
        ))}

      <Pressable
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backText}>
          Volver a la pantalla principal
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
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: '#526C88',
    marginBottom: 20,
  },
  infoBox: {
    backgroundColor: '#E7F0FB',
    padding: 15,
    borderRadius: 12,
    marginBottom: 24,
  },
  infoText: {
    color: '#315777',
    fontSize: 13,
    lineHeight: 20,
  },
  center: {
    alignItems: 'center',
    padding: 35,
  },
  loadingText: {
    marginTop: 15,
    color: '#526C88',
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    elevation: 2,
  },
  icon: {
    fontSize: 32,
    marginRight: 18,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#073B78',
  },
  code: {
    fontSize: 13,
    color: '#66788C',
    marginTop: 5,
  },
  units: {
    fontSize: 13,
    color: '#18764B',
    marginTop: 6,
  },
  errorBox: {
    backgroundColor: '#FBE5E5',
    borderRadius: 12,
    padding: 18,
    marginBottom: 20,
  },
  errorText: {
    color: '#A52323',
  },
  retryButton: {
    backgroundColor: '#0752A3',
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#526C88',
    textAlign: 'center',
    marginVertical: 30,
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
    textAlign: 'center',
  },
});
