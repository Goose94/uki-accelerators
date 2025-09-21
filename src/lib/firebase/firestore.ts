import type {
  CollectionReference,
  DocumentData,
  Firestore,
  Query,
  WithFieldValue,
} from "firebase/firestore";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
} from "firebase/firestore";
import { db } from "./clientApp";

type BaseFirestoreOptions = {
  firestore?: Firestore;
  path: string;
};

type CreateDocumentOptions = BaseFirestoreOptions & {
  object: WithFieldValue<DocumentData>;
};

type UpdateDocumentOptions = BaseFirestoreOptions & {
  id: string;
  object: WithFieldValue<DocumentData>;
};

export async function createDocument({
  firestore = db,
  path,
  object,
}: CreateDocumentOptions) {
  const collectionRef = collection(firestore, path);
  const docRef = await addDoc(collectionRef, object);
  return docRef.id;
}

export function updateDocument({
  firestore = db,
  path,
  id,
  object,
}: UpdateDocumentOptions) {
  const docRef = doc(firestore, path, id);
  return setDoc(docRef, object, { merge: true });
}

type GetDocumentOptions = BaseFirestoreOptions & {
  id: string;
};

export async function getDocument<T extends DocumentData>({
  firestore = db,
  path,
  id,
}: GetDocumentOptions): Promise<T> {
  const docRef = doc(firestore, path, id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as T;
  } else {
    throw new Error("Document does not exist");
  }
}

type DeleteDocumentOptions = BaseFirestoreOptions & {
  id: string;
};

export async function deleteDocument({
  firestore = db,
  path,
  id,
}: DeleteDocumentOptions): Promise<void> {
  const docRef = doc(firestore, path, id);
  await deleteDoc(docRef);
}

function applyQueryFilters<T, F>(q: Query<T>, _filters: F) {
  return q;
}

type GetCollectionOptions<F> = BaseFirestoreOptions & { filters: F };

type BaseDocument = {
  id: string;
  timestamp: string;
};

export async function getCollection<T extends DocumentData, F>({
  firestore = db,
  path,
  filters,
}: GetCollectionOptions<F>): Promise<(T & BaseDocument)[]> {
  const collectionRef = collection(firestore, path) as CollectionReference<T>;
  let q = query<T, DocumentData>(collectionRef);
  q = applyQueryFilters<T, F>(q, filters);

  const results = await getDocs<T, DocumentData>(q);
  return results.docs.map((doc) => {
    return {
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp.toDate(),
    };
  });
}
