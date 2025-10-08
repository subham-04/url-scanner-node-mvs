# Dockerfile Line 2 (The fix - using a current, versioned tag)
FROM mcr.microsoft.com/playwright:v1.56.0-noble

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install dependencies (including Playwright's browsers)
RUN npm install

# Copy the application code
COPY server.js .

# Expose the port the app runs on
EXPOSE 3000

# Command to run the application
CMD ["npm", "start"]