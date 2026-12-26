use std::time::Duration;

use base64::Engine;
use tungstenite::client::IntoClientRequest;
use tungstenite::http::HeaderValue;
use tungstenite::{connect, Message};

use crate::edge_drm::{generate_sec_ms_gec_v2, SEC_MS_GEC_VERSION, TRUSTED_CLIENT_TOKEN};

const WSS_BASE: &str = "wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1";

fn rand_hex(bytes: usize) -> String {
    let mut s = String::with_capacity(bytes * 2);
    for _ in 0..bytes {
        let b: u8 = rand::random();
        s.push_str(&format!("{:02x}", b));
    }
    s
}

// Convert unix seconds to a civil UTC date for the JS-style timestamp header.
fn civil_from_days(z: i64) -> (i64, u32, u32) {
    let z = z + 719468;
    let era = if z >= 0 { z } else { z - 146096 } / 146097;
    let doe = (z - era * 146097) as u64;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y = yoe as i64 + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = (doy - (153 * mp + 2) / 5 + 1) as u32;
    let m = (if mp < 10 { mp + 3 } else { mp - 9 }) as u32;
    (if m <= 2 { y + 1 } else { y }, m, d)
}

fn date_to_string() -> String {
    let secs = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0);
    let days = secs.div_euclid(86400);
    let rem = secs.rem_euclid(86400);
    let (y, m, d) = civil_from_days(days);
    let wd = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"][(days.rem_euclid(7)) as usize];
    let months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    format!(
        "{} {} {:02} {} {:02}:{:02}:{:02} GMT+0000 (Coordinated Universal Time)",
        wd,
        months[(m - 1) as usize],
        d,
        y,
        rem / 3600,
        (rem % 3600) / 60,
        rem % 60
    )
}

fn xml_escape(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    for ch in text.chars() {
        match ch {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&apos;"),
            c if c.is_control() && c != '\n' && c != '\r' && c != '\t' => out.push(' '),
            c => out.push(c),
        }
    }
    out
}

fn synthesize_chunk(text: &str, voice: &str) -> Result<Vec<u8>, String> {
    let connection_id = rand_hex(16);
    let url = format!(
        "{}?TrustedClientToken={}&ConnectionId={}&Sec-MS-GEC={}&Sec-MS-GEC-Version={}",
        WSS_BASE,
        TRUSTED_CLIENT_TOKEN,
        connection_id,
        generate_sec_ms_gec_v2(),
        SEC_MS_GEC_VERSION
    );
    let mut request = url
        .clone()
        .into_client_request()
        .map_err(|e| format!("构建朗读请求失败: {}", e))?;
    {
        let headers = request.headers_mut();
        headers.insert("Pragma", HeaderValue::from_static("no-cache"));
        headers.insert("Cache-Control", HeaderValue::from_static("no-cache"));
        headers.insert(
            "Origin",
            HeaderValue::from_static("chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold"),
        );
        headers.insert(
            "User-Agent",
            HeaderValue::from_static(
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0",
            ),
        );
        headers.insert("Accept-Language", HeaderValue::from_static("en-US,en;q=0.9"));
        headers.insert("Accept-Encoding", HeaderValue::from_static("gzip, deflate, br, zstd"));
        let cookie = format!("muid={};", rand_hex(16));
        if let Ok(v) = HeaderValue::from_str(&cookie) {
            headers.insert("Cookie", v);
        }
    }
    let (mut socket, _resp) = connect(request)
        .map_err(|e| format!("连接朗读服务失败: {}", e))?;

    match socket.get_mut() {
        tungstenite::stream::MaybeTlsStream::NativeTls(s) => {
            let _ = s.get_ref().set_read_timeout(Some(Duration::from_secs(30)));
        }
        tungstenite::stream::MaybeTlsStream::Plain(s) => {
            let _ = s.set_read_timeout(Some(Duration::from_secs(30)));
        }
        _ => {}
    }

    let timestamp = date_to_string();
    let config_msg = format!(
        "X-Timestamp:{}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{}\r\n",
        timestamp,
        r#"{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"true"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}"#
    );
    let ssml = format!(
        "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='{}'><prosody pitch='+0Hz' rate='+0%' volume='+0%'>{}</prosody></voice></speak>",
        voice,
        xml_escape(text)
    );
    let ssml_msg = format!(
        "X-RequestId:{}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:{}Z\r\nPath:ssml\r\n\r\n{}",
        connection_id, timestamp, ssml
    );
    socket
        .send(Message::Text(config_msg))
        .map_err(|e| format!("发送朗读配置失败: {}", e))?;
    socket
        .send(Message::Text(ssml_msg))
        .map_err(|e| format!("发送朗读文本失败: {}", e))?;

    let mut audio: Vec<u8> = Vec::new();
    let mut turn_ended = false;
    loop {
        match socket.read() {
            Ok(Message::Text(text)) => {
                if text.contains("Path:turn.end") {
                    turn_ended = true;
                    break;
                }
            }
            Ok(Message::Binary(data)) => {
                if data.len() < 4 {
                    continue;
                }
                let header_len = u16::from_be_bytes([data[0], data[1]]) as usize;
                let start = 2 + header_len;
                if data.len() > start {
                    audio.extend_from_slice(&data[start..]);
                }
            }
            Ok(Message::Ping(p)) => {
                let _ = socket.send(Message::Pong(p));
            }
            Ok(Message::Close(_)) => {
                break;
            }
            Ok(_) => {}
            Err(e) => {
                return Err(format!("读取朗读音频失败: {}", e));
            }
        }
    }
    let _ = socket.close(None);
    if audio.is_empty() {
        return Err(if turn_ended {
            "朗读服务没有返回音频（可能文本为空或包含无法朗读的字符）".to_string()
        } else {
            "朗读连接提前关闭，未收到完整音频".to_string()
        });
    }
    Ok(audio)
}

fn split_chunks(text: &str) -> Vec<String> {
    let max_chars = 800usize;
    let chars: Vec<char> = text.trim().chars().collect();
    let mut chunks = Vec::new();
    let mut start = 0usize;
    while start < chars.len() {
        let mut end = (start + max_chars).min(chars.len());
        if end < chars.len() {
            for i in (start + max_chars / 2..end).rev() {
                if matches!(chars[i], ' ' | '\n' | '，' | '。' | '!' | '?' | ';' | ':' | ',' | '.' | '！' | '？' | '；' | '：' | '、') {
                    end = i + 1;
                    break;
                }
            }
        }
        let chunk: String = chars[start..end].iter().collect();
        if !chunk.trim().is_empty() {
            chunks.push(chunk);
        }
        start = end;
    }
    chunks
}

pub fn synthesize(text: &str, voice: &str) -> Result<Vec<u8>, String> {
    if text.trim().is_empty() {
        return Err("文本为空，无法朗读".to_string());
    }
    let chunks = split_chunks(text);
    let mut all: Vec<u8> = Vec::new();
    for chunk in chunks {
        let mut last_err = String::new();
        let mut ok = false;
        for attempt in 0..2 {
            match synthesize_chunk(&chunk, voice) {
                Ok(data) => {
                    all.extend_from_slice(&data);
                    ok = true;
                    break;
                }
                Err(e) => {
                    last_err = e;
                    if attempt == 0 {
                        std::thread::sleep(Duration::from_millis(500));
                    }
                }
            }
        }
        if !ok {
            return Err(last_err);
        }
    }
    Ok(all)
}

#[tauri::command]
pub fn edge_tts(text: String, voice: String) -> Result<String, String> {
    let audio = synthesize(&text, &voice)?;
    Ok(base64::engine::general_purpose::STANDARD.encode(audio))
}
