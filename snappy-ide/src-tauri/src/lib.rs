use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;
use std::process::Command;

#[derive(Debug, Serialize, Deserialize)]
pub struct CompileResult {
    success: bool,
    stdout: String,
    stderr: String,
    executable_path: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct FileInfo {
    name: String,
    path: String,
    is_file: bool,
    is_dir: bool,
}

// Read file content
#[tauri::command]
fn read_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| format!("Failed to read file: {}", e))
}

// Write content to file
#[tauri::command]
fn write_file(path: String, content: String) -> Result<(), String> {
    fs::write(&path, content).map_err(|e| format!("Failed to write file: {}", e))
}

// Create a new file
#[tauri::command]
fn create_file(path: String) -> Result<(), String> {
    fs::write(&path, "").map_err(|e| format!("Failed to create file: {}", e))
}

// Delete a file
#[tauri::command]
fn delete_file(path: String) -> Result<(), String> {
    fs::remove_file(&path).map_err(|e| format!("Failed to delete file: {}", e))
}

// List directory contents
#[tauri::command]
fn list_directory(path: String) -> Result<Vec<FileInfo>, String> {
    let entries = fs::read_dir(&path).map_err(|e| format!("Failed to read directory: {}", e))?;
    
    let mut files = Vec::new();
    for entry in entries {
        if let Ok(entry) = entry {
            let metadata = entry.metadata().map_err(|e| e.to_string())?;
            let file_name = entry.file_name().to_string_lossy().to_string();
            let file_path = entry.path().to_string_lossy().to_string();
            
            files.push(FileInfo {
                name: file_name,
                path: file_path,
                is_file: metadata.is_file(),
                is_dir: metadata.is_dir(),
            });
        }
    }
    
    Ok(files)
}

// Compile C/C++ code
#[tauri::command]
fn compile_cpp(source_path: String, compiler_path: Option<String>) -> Result<CompileResult, String> {
    let source = Path::new(&source_path);
    let output_path = source.with_extension(if cfg!(windows) { "exe" } else { "" });
    
    // Use provided compiler path or default to gcc/g++
    let compiler = if let Some(path) = compiler_path {
        path
    } else {
        let extension = source.extension().and_then(|s| s.to_str()).unwrap_or("");
        match extension {
            "c" => "gcc".to_string(),
            "cpp" | "cc" | "cxx" => "g++".to_string(),
            _ => "gcc".to_string(),
        }
    };
    
    let output = Command::new(&compiler)
        .args(&[
            &source_path,
            "-o",
            output_path.to_str().unwrap(),
            "-Wall",
            "-Wextra",
        ])
        .output()
        .map_err(|e| format!("Failed to execute compiler: {}. Make sure GCC/G++ is installed.", e))?;
    
    Ok(CompileResult {
        success: output.status.success(),
        stdout: String::from_utf8_lossy(&output.stdout).to_string(),
        stderr: String::from_utf8_lossy(&output.stderr).to_string(),
        executable_path: if output.status.success() {
            Some(output_path.to_string_lossy().to_string())
        } else {
            None
        },
    })
}

// Run executable
#[tauri::command]
fn run_executable(path: String) -> Result<String, String> {
    let output = Command::new(&path)
        .output()
        .map_err(|e| format!("Failed to run executable: {}", e))?;
    
    let stdout = String::from_utf8_lossy(&output.stdout).to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).to_string();
    
    Ok(format!("{}{}", stdout, stderr))
}

// Check if path exists
#[tauri::command]
fn path_exists(path: String) -> bool {
    Path::new(&path).exists()
}

// Create directory
#[tauri::command]
fn create_directory(path: String) -> Result<(), String> {
    fs::create_dir_all(&path).map_err(|e| format!("Failed to create directory: {}", e))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            read_file,
            write_file,
            create_file,
            delete_file,
            list_directory,
            compile_cpp,
            run_executable,
            path_exists,
            create_directory
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
