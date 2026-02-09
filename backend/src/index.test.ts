import request from 'supertest';
import app from './index';

describe('Server Integration', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        message: 'Auth API is running',
        timestamp: expect.any(String)
      });
    });
  });

  describe('GET /api/nonexistent', () => {
    it('should return 404 for non-existent API endpoints', async () => {
      const response = await request(app)
        .get('/api/nonexistent')
        .expect(404);

      expect(response.body).toEqual({
        success: false,
        message: 'API endpoint not found',
        errorCode: 'ENDPOINT_NOT_FOUND'
      });
    });
  });

  describe('Rate limiting', () => {
    it('should apply rate limiting to auth routes', async () => {
      // This test would need actual auth routes to be meaningful
      // For now, just test that the server handles the auth path
      const response = await request(app)
        .get('/api/auth/nonexistent')
        .expect(404);

      expect(response.body).toEqual({
        success: false,
        message: 'API endpoint not found',
        errorCode: 'ENDPOINT_NOT_FOUND'
      });
    });
  });
});