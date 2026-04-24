import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI não definida nas variáveis de ambiente. Copie .env.example para .env e configure.');
  }
  await mongoose.connect(uri);
  console.log('MongoDB Atlas conectado com sucesso');
};

export default connectDB;
