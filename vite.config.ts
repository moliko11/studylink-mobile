
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, (process as any).cwd(), '');
  
  return {
    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.API_KEY)
    },
    server: {
      host: '0.0.0.0', 
      port: 5173,      
      proxy: {
        // 1. AI 推理服务 (Python - FastAPI/Flask/Triton)
        // 前端调用示例: api.stream('/ai/chat/stream', ...)
        // 实际请求路径: http://localhost:5000/chat/stream
        '/api/ai': {
          target: 'http://localhost:5000', 
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/ai/, '')
        },
        
        // 2. 业务管理服务 (Java - Spring Boot/Cloud)
        // 前端调用示例: api.get('/user/chat/sessions')
        // 实际请求路径: http://localhost:8080/user/chat/sessions
        '/api': {
          target: 'http://localhost:8080', 
          changeOrigin: true
        }
      }
    }
  };
});
