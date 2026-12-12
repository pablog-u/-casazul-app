
import { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useRouter } from 'expo-router';
import { signInAnonymously } from 'firebase/auth';
import { collection, getDocs } from 'firebase/firestore';

import { auth, db } from '../services/firebase';

type Material = {
  id: string;
  codigo: string;
  nombre: string;
  unidades: number;
};

export default function PruebaFirebaseScreen() {
  const router = useRouter();

  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState(
    'Presiona el botón para consultar Firestore.'
  );
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [exito, setExito] = useState(false);

  async function consultarInventario() {
    setCargando(true);
    setExito(false);
    setMateriales([]);
    setMensaje('Conectando con Firebase...');

    try {
      // Iniciar sesión de demostración.
      await signInAnonymously(auth);

      setMensaje('Consultando inventario en Firestore...');

      // Obtener documentos de la colección inventario.
      const consulta = await getDocs(
        collection(db, 'inventario')
      );

      const resultados: Material[] = consulta.docs.map(
        (documento) => {
          const datos = documento.data();

          return {
            id: documento.id,
            codigo: String(datos.codigo ?? documento.id),
            nombre: String(datos.nombre ?? 'Sin nombre'),
            unidades: Number(datos.unidades ?? 0),
          };
        }
      );

      setMateriales(resultados);
      setExito(true);
      setMensaje(
        `Consulta completada: ${resultados.length} materiales encontrados.`
      );
    } catch (error: unknown) {
      const codigo =
        error &&
        typeof error === 'object' &&
        'code' in error
          ? String(error.code)
          : 'desconocido';

      setMensaje('Error de Firebase: ' + codigo);
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>
        Prueba de Firestore
      </Text>

      <Text style={styles.description}>
        Consultaremos el inventario guardado
        en la base de datos de CasAzul.
      </Text>

      <Pressable
        style={[
          styles.button,
          cargando && styles.buttonDisabled,
        ]}
        disabled={cargando}
        onPress={consultarInventario}
      >
        <Text style={styles.buttonText}>
          Consultar inventario
        </Text>
      </Pressable>

      {cargando && (
        <ActivityIndicator
          size="large"
          color="#0752A3"
          style={styles.loading}
        />
      )}

      <View style={styles.messageCard}>
        <Text style={styles.message}>
          {exito ? '✅ ' : ''}
          {mensaje}
        </Text>
      </View>

      {materiales.map((material) => (
        <View
          key={material.id}
          style={styles.materialCard}
        >
          <Text style={styles.materialName}>
            {material.nombre}
          </Text>

          <Text style={styles.materialInfo}>
            Código: {material.codigo}
          </Text>

          <Text style={styles.materialInfo}>
            Unidades registradas: {material.unidades}
          </Text>
        </View>
      ))}

      <Text style={styles.note}>
        Esta consulta es de solo lectura.
        No modifica los materiales ni registra préstamos.
      </Text>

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
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#526C88',
    lineHeight: 23,
    marginBottom: 25,
  },
  button: {
    backgroundColor: '#0752A3',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 18,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loading: {
    marginVertical: 20,
  },
  messageCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
  },
  message: {
    fontSize: 15,
    color: '#073B78',
    textAlign: 'center',
    lineHeight: 23,
  },
  materialCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    marginBottom: 12,
    elevation: 2,
  },
  materialName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#073B78',
    marginBottom: 8,
  },
  materialInfo: {
    fontSize: 14,
    color: '#526C88',
    marginTop: 5,
  },
  note: {
    fontSize: 12,
    color: '#66788C',
    textAlign: 'center',
    lineHeight: 19,
    marginVertical: 18,
  },
  backButton: {
    borderWidth: 1,
    borderColor: '#0752A3',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  backText: {
    color: '#0752A3',
    fontWeight: 'bold',
  },
});
