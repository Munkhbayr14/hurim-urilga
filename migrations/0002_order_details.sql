-- Төлөхийн өмнө бичсэн нэр, огноо, өнгө (lib/types.ts OrderDetails). Төлмөгц урилгад орно.
ALTER TABLE orders ADD COLUMN details TEXT NOT NULL DEFAULT '{}';
