#[tauri::command]
pub async fn set_overlay_regions(
    window: tauri::WebviewWindow,
    rects: Vec<[f64; 4]>,
) -> Result<(), String> {
    if window.label() != "social"
        && window.label() != "friend-rail"
        && window.label() != "park-pet"
        && !window.label().starts_with("park-guest-")
    {
        return Err("只适用于桌面场景".into());
    }
    if rects.len() > 12000
        || rects
            .iter()
            .flatten()
            .any(|n| !n.is_finite() || n.abs() > 20000.0)
    {
        return Err("窗口区域无效".into());
    }
    #[cfg(windows)]
    {
        use windows::Win32::{
            Foundation::HWND,
            Graphics::Gdi::{CombineRgn, CreateRectRgn, DeleteObject, SetWindowRgn, RGN_OR},
        };
        let scale = window.scale_factor().map_err(|e| e.to_string())?;
        let hwnd = HWND(window.hwnd().map_err(|e| e.to_string())?.0);
        unsafe {
            let region = CreateRectRgn(0, 0, 0, 0);
            if region.0.is_null() {
                return Err("无法创建窗口区域".into());
            }
            for [x, y, w, h] in rects {
                if w <= 0.0 || h <= 0.0 {
                    continue;
                }
                let part = CreateRectRgn(
                    (x * scale).floor() as i32,
                    (y * scale).floor() as i32,
                    ((x + w) * scale).ceil() as i32,
                    ((y + h) * scale).ceil() as i32,
                );
                if part.0.is_null() {
                    let _ = DeleteObject(region);
                    return Err("无法创建窗口区域".into());
                }
                let combined = CombineRgn(region, region, part, RGN_OR);
                let _ = DeleteObject(part);
                if combined.0 == 0 {
                    let _ = DeleteObject(region);
                    return Err("无法合并窗口区域".into());
                }
            }
            // SetWindowRgn transfers ownership to Windows only on success.
            if SetWindowRgn(hwnd, region, true) == 0 {
                let _ = DeleteObject(region);
                return Err("无法更新窗口区域".into());
            }
        }
    }
    Ok(())
}
