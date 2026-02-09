import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';

class AboutCompanyScreen extends StatelessWidget {
  const AboutCompanyScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        backgroundColor: AppTheme.surface,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: AppTheme.textPrimary),
          onPressed: () => Navigator.pop(context),
        ),
        title: const Text(
          'About Company',
          style: TextStyle(
            color: AppTheme.textPrimary,
            fontSize: 20,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppTheme.horizontalPadding),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 24),

            // Company logo/name
            Center(
              child: Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: AppTheme.primarySoft,
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.business,
                  size: 64,
                  color: AppTheme.primary,
                ),
              ),
            ),
            const SizedBox(height: 24),

            Center(
              child: Text(
                'Signity Solutions Pvt Ltd',
                style: Theme.of(
                  context,
                ).textTheme.headlineMedium?.copyWith(fontSize: 24),
                textAlign: TextAlign.center,
              ),
            ),
            const SizedBox(height: 32),

            // About section
            _buildSectionCard(
              context,
              title: 'About Us',
              content:
                  'Signity Solutions is a leading IT services and consulting company '
                  'specializing in delivering innovative technology solutions. We help '
                  'businesses transform digitally and achieve their goals through '
                  'cutting-edge technology and expert consulting.',
            ),
            const SizedBox(height: 16),

            // Services section
            _buildSectionCard(
              context,
              title: 'Our Services',
              content: '',
              children: [
                _buildServiceItem(Icons.code, 'Custom Software Development'),
                _buildServiceItem(
                  Icons.phone_android,
                  'Mobile App Development',
                ),
                _buildServiceItem(Icons.web, 'Web Development'),
                _buildServiceItem(Icons.cloud, 'Cloud Solutions'),
                _buildServiceItem(Icons.transform, 'Digital Transformation'),
                _buildServiceItem(Icons.support_agent, 'IT Consulting'),
              ],
            ),
            const SizedBox(height: 16),

            // Company info
            _buildSectionCard(
              context,
              title: 'Company Information',
              content: '',
              children: [
                _buildInfoRow(Icons.calendar_today, 'Founded', '2009'),
                const SizedBox(height: 12),
                _buildInfoRow(Icons.location_on, 'Headquarters', 'India'),
                const SizedBox(height: 12),
                _buildInfoRow(Icons.people, 'Focus', 'Innovation & Quality'),
                const SizedBox(height: 12),
                _buildInfoRow(Icons.star, 'Mission', 'Customer Satisfaction'),
              ],
            ),
            const SizedBox(height: 16),

            // Values section
            _buildSectionCard(
              context,
              title: 'Our Values',
              content: '',
              children: [
                _buildValueChip('Innovation'),
                _buildValueChip('Quality'),
                _buildValueChip('Integrity'),
                _buildValueChip('Excellence'),
                _buildValueChip('Customer Focus'),
                _buildValueChip('Teamwork'),
              ],
            ),
            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }

  Widget _buildSectionCard(
    BuildContext context, {
    required String title,
    required String content,
    List<Widget>? children,
  }) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppTheme.surface,
        borderRadius: BorderRadius.circular(AppTheme.cardRadius),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.05),
            blurRadius: 10,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
              fontSize: 18,
              fontWeight: FontWeight.w600,
            ),
          ),
          if (content.isNotEmpty) ...[
            const SizedBox(height: 12),
            Text(
              content,
              style: const TextStyle(
                fontSize: 15,
                color: AppTheme.textSecondary,
                height: 1.5,
              ),
            ),
          ],
          if (children != null) ...[const SizedBox(height: 16), ...children],
        ],
      ),
    );
  }

  Widget _buildServiceItem(IconData icon, String service) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              color: AppTheme.primarySoft,
              borderRadius: BorderRadius.circular(8),
            ),
            child: Icon(icon, color: AppTheme.primary, size: 18),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              service,
              style: const TextStyle(fontSize: 15, color: AppTheme.textPrimary),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInfoRow(IconData icon, String label, String value) {
    return Row(
      children: [
        Icon(icon, size: 20, color: AppTheme.primary),
        const SizedBox(width: 12),
        Text(
          '$label: ',
          style: const TextStyle(
            fontSize: 15,
            fontWeight: FontWeight.w600,
            color: AppTheme.textPrimary,
          ),
        ),
        Expanded(
          child: Text(
            value,
            style: const TextStyle(fontSize: 15, color: AppTheme.textSecondary),
          ),
        ),
      ],
    );
  }

  Widget _buildValueChip(String value) {
    return Container(
      margin: const EdgeInsets.only(right: 8, bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      decoration: BoxDecoration(
        color: AppTheme.primarySoft,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        value,
        style: const TextStyle(
          fontSize: 14,
          fontWeight: FontWeight.w500,
          color: AppTheme.primary,
        ),
      ),
    );
  }
}
