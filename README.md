# SpaceEye by Neptunia
A social media website that is all about space to efficiently view cool space images. Users can post images, leave comments on a specific image, leave a like on a specific image. Users can search for images using the titles of the images and using the uploaded date, or popular images (using likes).

# Production Deployment
~~https://neptunia-hae5hqa0gygrbtdx.canadacentral-01.azurewebsites.net/~~
https://neptunia.onrender.com/ <- use this for now

## Environment Variable Setup
 
### Root in .env
- ATLAS_URI (Mongo URI Token)
- AZURE_BLOB_CONTAINER (Azure Blob Storage Credentials)
- AZURE_SAS (Azure Blob Storage Credentials)
- AZURE_STORAGE_ACCOUNT (Azure Blob Storage Credentials)
- EXPO_PUBLIC_WEB_CLIENT_ID (Web Client Id for Google OAuth)
- EXPO_PUBLIC_ANDROID_CLIENT_ID (Android Client Id for Google Oauth)
- EXPO_PUBLIC_WEB_ADDR=https://neptunia-hae5hqa0gygrbtdx.canadacentral-01.azurewebsites.net/
- EXPO_PUBLIC_DEV_IP (Your IPv4 address)
- JWT_SECRET (a secret token of your choosing)

## Setup for Development

> At root

1. Install dependencies:
```bash
npm run install
```

2. Build the project:
```bash
npm run build
```

3. Start Server:
```bash
npm run start
```

## Run Android
1. Setup environment variables from a previous step

- Build android app (directory) *Builds from /client/app for the android app (If you are modifying client-side code)
```bash
npx expo prebuild --platform android --npm
```

- Run android in /client connected to Android Device or Emulator
```bash
npm run android
```

## Running Tests

Go to Server directory:
```bash
cd Server
```

Run Unit Tests:
```bash
npm run test
```

## Running Seeding
Go to Server directory:
```bash
cd Server
```
Create .env file with these environment variable:
```bash
ATLAS_URI= (Mongo URI Token)
NASA= (NASA API Key)
```
Run seed:
```bash
npm run seed
```

# Test Deployment
https://neptunia.onrender.com/

It's quick and it's free. We are all familar using this deployment service.

# Monitoring Service
We chose UptimeRobot to monitor our deployment. It's a free option we are familiar with because we got a chance to play around with in one our Software Deployment Lab.

## Team
- Nicholas Pouliezos
- Vijay Patel
- Yun Chen Qian
- Vinson Chiu
