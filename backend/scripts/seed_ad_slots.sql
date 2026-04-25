INSERT INTO ad_slots (slot_name, ad_type, content_url, click_url, config_json, is_active) VALUES 
('dashboard_top', 'image', 'https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=2070', '/register', '{"rotation_weight": 1.0}', true),
('dashboard_sidebar', 'image', 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=2070', '/dashboard/billing', '{"rotation_weight": 1.0}', true),
('dashboard_bottom', 'image', 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?q=80&w=2070', '/register', '{"rotation_weight": 0.8}', true),
('page_interstitial', 'image', 'https://images.unsplash.com/photo-1489944440615-453fc2b6a9a9?q=80&w=2070', '/register', '{"rotation_weight": 1.0}', true),
('landing_footer', 'image', 'https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=2070', '/register', '{"rotation_weight": 1.0}', true)
ON CONFLICT (slot_name) DO NOTHING;
