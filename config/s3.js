// config/s3.js
const { S3Client } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
  region: "eu-north-1", // sizning bucket regioningiz
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
  // endpoint va forcePathStyle faqat maxsus S3 serverlar uchun kerak bo‘ladi, AWS officialda kerak emas
});

module.exports = s3;



