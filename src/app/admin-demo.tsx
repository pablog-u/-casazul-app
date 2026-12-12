
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { useRouter } from 'expo-router';
import {
    signInAnonymously,
    signInWithEmailAndPassword,
    signOut,
} from 'firebase/auth';

import {
    collection,
    deleteDoc,
    doc,
    getDocs,
    setDoc,
    updateDoc,
} from 'firebase/firestore';

import { auth, db } from '../services/firebase';

type Material = {
  id: string;
  codigo: string;
  nombre: string;
  unidades: number;
};

export default function AdminDemoScreen() {
  const router = useRouter();

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [autorizado, setAutorizado] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const [materiales, setMateriales] = useState<Material[]>([]);

  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');
  const [unidades, setUnidades] = useState('1');
  const [editando, setEditando] = useState(false);

  const coleccion = collection(db, 'inventario_demo');

  function obtenerError(error: unknown) {
    if (error && typeof error === 'object' && 'code' in error) {
      return String(error.code);
    }
    return 'desconocido';
  }

  async function cargarMateriales() {
    const resultado = await getDocs(coleccion);

    const lista: Material[] = resultado.docs.map((item) => {
      const datos = item.data();

      return {
        id: item.id,
        codigo: String(datos.codigo ?? item.id),
        nombre: String(datos.nombre ?? 'Sin nombre'),
        unidades: Number(datos.unidades ?? 0),
      };
    });

    lista.sort((a, b) => a.codigo.localeCompare(b.codigo));
    setMateriales(lista);
  }

  async function ingresar() {
    if (!correo.trim() || !contrasena) {
      Alert.alert(
        'Datos requeridos',
        'Introduce el correo y la contraseña.'
      );
      return;
    }

    setOcupado(true);
    setMensaje('');

    try {
      await signInWithEmailAndPassword(
        auth,
        correo.trim(),
        contrasena
      );

      // Verificar permisos mediante lectura de Firestore.
      await cargarMateriales();

      setAutorizado(true);
      setContrasena('');
      setMensaje('Acceso administrativo de prueba autorizado.');
    } catch (error) {
      setAutorizado(false);
      setMensaje('No se pudo acceder: ' + obtenerError(error));
    } finally {
      setOcupado(false);
    }
  }

  function limpiarFormulario() {
    setCodigo('');
    setNombre('');
    setUnidades('1');
    setEditando(false);
  }

  async function guardarMaterial() {
    const id = codigo.trim().toUpperCase();
    const nombreLimpio = nombre.trim();
    const cantidad = Number(unidades.trim());

    if (
      !id ||
      !nombreLimpio ||
      !/^[A-Z0-9-]+$/.test(id) ||
      !/^\d+$/.test(unidades.trim()) ||
      !Number.isSafeInteger(cantidad) ||
      cantidad < 0
    ) {
      Alert.alert(
        'Datos inválidos',
        'Introduce código (letras, números o guiones), nombre y unidades enteras no negativas.'
      );
      return;
    }

    setOcupado(true);
    setMensaje('');

    try {
      const referencia = doc(db, 'inventario_demo', id);

      if (editando) {
        // UPDATE
        await updateDoc(referencia, {
          nombre: nombreLimpio,
          unidades: cantidad,
        });

        setMensaje('Material actualizado correctamente.');
      } else {
        // CREATE
        // Evitar sobrescribir un código existente.
        if (materiales.some((item) => item.id === id)) {
          Alert.alert(
            'Código existente',
            'Ese código ya está registrado.'
          );
          return;
        }

        await setDoc(referencia, {
          codigo: id,
          nombre: nombreLimpio,
          unidades: cantidad,
        });

        setMensaje('Material creado correctamente.');
      }

      limpiarFormulario();
      await cargarMateriales();
    } catch (error) {
      setMensaje('Error al guardar: ' + obtenerError(error));
    } finally {
      setOcupado(false);
    }
  }

  function seleccionarMaterial(material: Material) {
    setCodigo(material.codigo);
    setNombre(material.nombre);
    setUnidades(String(material.unidades));
    setEditando(true);
    setMensaje('Editando ' + material.codigo);
  }

  function confirmarEliminacion(material: Material) {
    Alert.alert(
      'Eliminar material',
      '¿Deseas eliminar ' + material.nombre + ' de inventario_demo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            void eliminarMaterial(material.id);
          },
        },
      ]
    );
  }

  async function eliminarMaterial(id: string) {
    setOcupado(true);
    setMensaje('');

    try {
      // DELETE
      await deleteDoc(doc(db, 'inventario_demo', id));

      limpiarFormulario();
      await cargarMateriales();
      setMensaje('Material eliminado correctamente.');
    } catch (error) {
      setMensaje('Error al eliminar: ' + obtenerError(error));
    } finally {
      setOcupado(false);
    }
  }

  async function salir() {
    setOcupado(true);

    try {
      await signOut(auth);

      // Restaurar la sesión de demostración del catálogo.
      await signInAnonymously(auth);

      setAutorizado(false);
      router.back();
    } catch (error) {
      setMensaje('Error al salir: ' + obtenerError(error));
    } finally {
      setOcupado(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>
        Administración de prueba
      </Text>

      <Text style={styles.subtitle}>
        CRUD de materiales para el proyecto E3.
      </Text>

      {!autorizado ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Ingreso administrativo
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Correo administrativo"
            value={correo}
            onChangeText={setCorreo}
            autoCapitalize="none"
            keyboardType="email-address"
            autoCorrect={false}
          />

          <TextInput
            style={styles.input}
            placeholder="Contraseña"
            value={contrasena}
            onChangeText={setContrasena}
            secureTextEntry
            autoCapitalize="none"
          />

          <Pressable
            style={styles.primaryButton}
            disabled={ocupado}
            onPress={() => void ingresar()}
          >
            <Text style={styles.primaryText}>
              Ingresar como administrador
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              {editando ? 'Actualizar material' : 'Agregar material'}
            </Text>

            <TextInput
              style={[
                styles.input,
                editando && styles.disabledInput,
              ]}
              placeholder="Código (ej. D-01)"
              value={codigo}
              onChangeText={setCodigo}
              editable={!editando}
              autoCapitalize="characters"
            />

            <TextInput
              style={styles.input}
              placeholder="Nombre del material"
              value={nombre}
              onChangeText={setNombre}
            />

            <TextInput
              style={styles.input}
              placeholder="Cantidad de unidades"
              value={unidades}
              onChangeText={setUnidades}
              keyboardType="number-pad"
            />

            <Pressable
              style={styles.primaryButton}
              disabled={ocupado}
              onPress={() => void guardarMaterial()}
            >
              <Text style={styles.primaryText}>
                {editando ? 'Guardar cambios' : 'Agregar material'}
              </Text>
            </Pressable>

            {editando && (
              <Pressable
                style={styles.secondaryButton}
                onPress={limpiarFormulario}
              >
                <Text style={styles.secondaryText}>
                  Cancelar edición
                </Text>
              </Pressable>
            )}
          </View>

          <Text style={styles.sectionTitle}>
            Materiales de demostración
          </Text>

          {materiales.length === 0 && (
            <Text style={styles.emptyText}>
              Todavía no hay materiales registrados.
            </Text>
          )}

          {materiales.map((material) => (
            <View key={material.id} style={styles.card}>
              <Text style={styles.materialName}>
                {material.nombre}
              </Text>

              <Text style={styles.materialInfo}>
                Código: {material.codigo}
              </Text>

              <Text style={styles.materialInfo}>
                Unidades: {material.unidades}
              </Text>

              <View style={styles.actions}>
                <Pressable
                  style={styles.editButton}
                  disabled={ocupado}
                  onPress={() => seleccionarMaterial(material)}
                >
                  <Text style={styles.editText}>
                    Editar
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.deleteButton}
                  disabled={ocupado}
                  onPress={() => confirmarEliminacion(material)}
                >
                  <Text style={styles.deleteText}>
                    Eliminar
                  </Text>
                </Pressable>
              </View>
            </View>
          ))}

          <Pressable
            style={styles.secondaryButton}
            disabled={ocupado}
            onPress={() => void salir()}
          >
            <Text style={styles.secondaryText}>
              Cerrar sesión administrativa
            </Text>
          </Pressable>
        </>
      )}

      {ocupado && (
        <ActivityIndicator
          size="large"
          color="#0752A3"
          style={styles.loading}
        />
      )}

      {!!mensaje && (
        <View style={styles.messageBox}>
          <Text style={styles.message}>
            {mensaje}
          </Text>
        </View>
      )}

      {!autorizado && (
        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.back()}
        >
          <Text style={styles.secondaryText}>
            Volver
          </Text>
        </Pressable>
      )}

      <Text style={styles.note}>
        Entorno académico. Solo se modifica
        la colección inventario_demo.
      </Text>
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
    paddingBottom: 45,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0752A3',
    marginBottom: 10,
  },
  subtitle: {
    color: '#526C88',
    fontSize: 14,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#073B78',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCD8E6',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#17324D',
    marginBottom: 14,
  },
  disabledInput: {
    backgroundColor: '#E7ECF2',
  },
  primaryButton: {
    backgroundColor: '#0752A3',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
    textAlign: 'center',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#0752A3',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginTop: 12,
  },
  secondaryText: {
    color: '#0752A3',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  materialName: {
    color: '#073B78',
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 8,
  },
  materialInfo: {
    color: '#526C88',
    fontSize: 14,
    marginBottom: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 15,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#E7F0FB',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  editText: {
    color: '#0752A3',
    fontWeight: 'bold',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FBE5E5',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  deleteText: {
    color: '#A52323',
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#66788C',
    textAlign: 'center',
    marginBottom: 22,
  },
  messageBox: {
    backgroundColor: '#E7F0FB',
    borderRadius: 12,
    padding: 17,
    marginTop: 18,
  },
  message: {
    color: '#073B78',
    textAlign: 'center',
    lineHeight: 21,
  },
  loading: {
    marginTop: 18,
  },
  note: {
    color: '#66788C',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 25,
  },
});
