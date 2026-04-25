-- Add landing_mid and duplicate ads for rotation demo
INSERT INTO ad_slots (slot_name, ad_type, content_url, click_url, config_json, impression_count, click_count, is_active) VALUES 
('landing_mid', 'image', 'https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2070', '/register', '{"rotation_weight": 1.0}', 0, 0, true);

-- Add second ad for landing_top for rotation demo
INSERT INTO ad_slots (slot_name, ad_type, content_url, click_url, config_json, impression_count, click_count, is_active) VALUES 
('landing_top', 'image', 'https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=2070', '/dashboard/billing', '{"rotation_weight": 0.8}', 0, 0, true);

-- Add second ad for dashboard_top for rotation demo  
INSERT INTO ad_slots (slot_name, ad_type, content_url, click_url, config_json, impression_count, click_count, is_active) VALUES 
('dashboard_top', 'image', 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?q=80&w=2070', '/dashboard/billing', '{"rotation_weight": 0.7}', 0, 0, true);
