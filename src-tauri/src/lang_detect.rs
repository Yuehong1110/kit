use once_cell::sync::OnceCell;

use lingua::{Language, LanguageDetector, LanguageDetectorBuilder};

// 仅保留常用语种以减小二进制体积，并在首次检测时才初始化模型
static DETECTOR: OnceCell<LanguageDetector> = OnceCell::new();

fn detector() -> &'static LanguageDetector {
    DETECTOR.get_or_init(|| {
        let languages = vec![
            Language::Chinese,
            Language::Japanese,
            Language::English,
            Language::Korean,
            Language::French,
            Language::Spanish,
            Language::German,
            Language::Russian,
            Language::Italian,
            Language::Portuguese,
        ];
        LanguageDetectorBuilder::from_languages(&languages).build()
    })
}

#[tauri::command]
pub fn lang_detect(text: &str) -> Result<&'static str, ()> {
    if let Some(lang) = detector().detect_language_of(text) {
        match lang {
            Language::Chinese => Ok("zh_cn"),
            Language::Japanese => Ok("ja"),
            Language::English => Ok("en"),
            Language::Korean => Ok("ko"),
            Language::French => Ok("fr"),
            Language::Spanish => Ok("es"),
            Language::German => Ok("de"),
            Language::Russian => Ok("ru"),
            Language::Italian => Ok("it"),
            Language::Portuguese => Ok("pt_pt"),
        }
    } else {
        Ok("en")
    }
}
