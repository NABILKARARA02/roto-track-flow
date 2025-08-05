-- Fix function search_path issues

CREATE OR REPLACE FUNCTION public.get_cached_distance(origin_city text, destination_city text)
 RETURNS TABLE(distance_km numeric, straight_line_distance numeric, road_factor numeric, cache_hit boolean)
 LANGUAGE plpgsql
 SET search_path TO ''
AS $$
DECLARE
    cache_result public.distance_cache%ROWTYPE;
BEGIN
    -- Check the cache for the requested distance
    SELECT * INTO cache_result
    FROM public.distance_cache
    WHERE origin_city = origin_city
    AND destination_city = destination_city
    LIMIT 1;

    -- If cache hit, return the cached result
    IF FOUND THEN
        RETURN QUERY
        SELECT cache_result.distance_km,
               cache_result.straight_line_distance,
               cache_result.road_factor,
               TRUE;
    ELSE
        -- Otherwise, calculate the distance and insert into cache (simplified version)
        INSERT INTO public.distance_cache (origin_city, destination_city, distance_km, straight_line_distance, road_factor)
        VALUES (origin_city, destination_city, 100.0, 80.0, 1.2);  -- Placeholder calculation

        RETURN QUERY 
        SELECT 100.0, 80.0, 1.2, FALSE;  -- Return calculated values with cache miss
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.process_orders_batch_with_cursor(batch_size integer DEFAULT 10, max_processing_time_minutes integer DEFAULT 5)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $$
DECLARE
    order_record public.orders%ROWTYPE;
    start_time TIMESTAMP;
    processing_time INTERVAL;
    cursor CURSOR FOR 
        SELECT * FROM public.orders
        WHERE status = 'pending'
        LIMIT batch_size;
BEGIN
    OPEN cursor;
    FETCH cursor INTO order_record;
    start_time := NOW();

    -- Loop through the cursor to process orders
    LOOP
        -- Process the order here (e.g., calculate price, apply distance, etc.)
        UPDATE public.orders
        SET status = 'processed', updated_at = NOW()
        WHERE id = order_record.id;

        -- Check for time limits
        processing_time := NOW() - start_time;
        IF processing_time > INTERVAL '1 minute' * max_processing_time_minutes THEN
            CLOSE cursor;
            RETURN;
        END IF;

        FETCH cursor INTO order_record;
        EXIT WHEN NOT FOUND;
    END LOOP;

    CLOSE cursor;
END;
$$;

CREATE OR REPLACE FUNCTION public.cleanup_distance_cache(days_to_keep integer DEFAULT 30)
 RETURNS integer
 LANGUAGE plpgsql
 SET search_path TO ''
AS $$
BEGIN
    DELETE FROM public.distance_cache
    WHERE calculated_at < NOW() - INTERVAL '1 day' * days_to_keep;

    -- Return number of rows deleted
    RETURN ROW_COUNT;
END;
$$;