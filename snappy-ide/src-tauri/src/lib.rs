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

// Multi-language compilation
#[tauri::command]
fn compile_multi_language(
    source_path: String,
    language: String,
    compiler_path: Option<String>,
    flags: Vec<String>
) -> Result<CompileResult, String> {
    let source = Path::new(&source_path);
    
    match language.as_str() {
        "c" | "cpp" => compile_c_cpp(source_path, compiler_path, flags),
        "python" => run_python(source_path, compiler_path),
        "javascript" | "js" => run_javascript(source_path, compiler_path),
        "java" => compile_java(source_path, compiler_path, flags),
        "rust" => compile_rust(source_path, compiler_path, flags),
        "go" => compile_go(source_path, compiler_path, flags),
        _ => Err(format!("Unsupported language: {}", language))
    }
}

// Enhanced C/C++ compilation
fn compile_c_cpp(source_path: String, compiler_path: Option<String>, flags: Vec<String>) -> Result<CompileResult, String> {
    let source = Path::new(&source_path);
    let output_path = source.with_extension(if cfg!(windows) { "exe" } else { "" });
    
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
    
    let mut args = vec![&source_path, "-o", output_path.to_str().unwrap()];
    let flag_refs: Vec<&str> = flags.iter().map(|s| s.as_str()).collect();
    args.extend(flag_refs);
    
    let output = Command::new(&compiler)
        .args(&args)
        .output()
        .map_err(|e| format!("Failed to execute compiler '{}': {}. Make sure it's installed and in PATH.", compiler, e))?;
    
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

// Python execution
fn run_python(source_path: String, interpreter_path: Option<String>) -> Result<CompileResult, String> {
    let python = interpreter_path.unwrap_or_else(|| "python".to_string());
    
    let output = Command::new(&python)
        .args(&[&source_path])
        .output()
        .map_err(|e| format!("Failed to execute Python interpreter '{}': {}. Make sure Python is installed and in PATH.", python, e))?;
    
    Ok(CompileResult {
        success: output.status.success(),
        stdout: String::from_utf8_lossy(&output.stdout).to_string(),
        stderr: String::from_utf8_lossy(&output.stderr).to_string(),
        executable_path: None, // Python scripts don't produce executables
    })
}

// JavaScript/Node.js execution
fn run_javascript(source_path: String, node_path: Option<String>) -> Result<CompileResult, String> {
    let node = node_path.unwrap_or_else(|| "node".to_string());
    
    let output = Command::new(&node)
        .args(&[&source_path])
        .output()
        .map_err(|e| format!("Failed to execute Node.js '{}': {}. Make sure Node.js is installed and in PATH.", node, e))?;
    
    Ok(CompileResult {
        success: output.status.success(),
        stdout: String::from_utf8_lossy(&output.stdout).to_string(),
        stderr: String::from_utf8_lossy(&output.stderr).to_string(),
        executable_path: None,
    })
}

// Java compilation and execution
fn compile_java(source_path: String, compiler_path: Option<String>, flags: Vec<String>) -> Result<CompileResult, String> {
    let source = Path::new(&source_path);
    let javac = compiler_path.unwrap_or_else(|| "javac".to_string());
    
    // Compile first
    let mut compile_args = vec![&source_path];
    let flag_refs: Vec<&str> = flags.iter().map(|s| s.as_str()).collect();
    compile_args.extend(flag_refs);
    
    let compile_output = Command::new(&javac)
        .args(&compile_args)
        .output()
        .map_err(|e| format!("Failed to execute Java compiler '{}': {}. Make sure JDK is installed and in PATH.", javac, e))?;
    
    if !compile_output.status.success() {
        return Ok(CompileResult {
            success: false,
            stdout: String::from_utf8_lossy(&compile_output.stdout).to_string(),
            stderr: String::from_utf8_lossy(&compile_output.stderr).to_string(),
            executable_path: None,
        });
    }
    
    // Run the compiled class
    let class_name = source.file_stem().unwrap().to_str().unwrap();
    let parent_dir = source.parent().unwrap().to_str().unwrap();
    
    let run_output = Command::new("java")
        .args(&["-cp", parent_dir, class_name])
        .output()
        .map_err(|e| format!("Failed to execute Java runtime: {}", e))?;
    
    let mut stdout = String::from_utf8_lossy(&compile_output.stdout).to_string();
    stdout.push_str(&String::from_utf8_lossy(&run_output.stdout));
    
    let mut stderr = String::from_utf8_lossy(&compile_output.stderr).to_string();
    stderr.push_str(&String::from_utf8_lossy(&run_output.stderr));
    
    Ok(CompileResult {
        success: run_output.status.success(),
        stdout,
        stderr,
        executable_path: None,
    })
}

// Rust compilation
fn compile_rust(source_path: String, compiler_path: Option<String>, flags: Vec<String>) -> Result<CompileResult, String> {
    let source = Path::new(&source_path);
    let output_path = source.with_extension(if cfg!(windows) { "exe" } else { "" });
    let rustc = compiler_path.unwrap_or_else(|| "rustc".to_string());
    
    let mut args = vec![&source_path, "-o", output_path.to_str().unwrap()];
    let flag_refs: Vec<&str> = flags.iter().map(|s| s.as_str()).collect();
    args.extend(flag_refs);
    
    let output = Command::new(&rustc)
        .args(&args)
        .output()
        .map_err(|e| format!("Failed to execute Rust compiler '{}': {}. Make sure Rust is installed and in PATH.", rustc, e))?;
    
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

// Go compilation
fn compile_go(source_path: String, compiler_path: Option<String>, flags: Vec<String>) -> Result<CompileResult, String> {
    let source = Path::new(&source_path);
    let output_path = source.with_extension(if cfg!(windows) { "exe" } else { "" });
    let go_cmd = compiler_path.unwrap_or_else(|| "go".to_string());
    
    let mut args = vec!["build", "-o", output_path.to_str().unwrap()];
    let flag_refs: Vec<&str> = flags.iter().map(|s| s.as_str()).collect();
    args.extend(flag_refs);
    args.push(&source_path);
    
    let output = Command::new(&go_cmd)
        .args(&args)
        .output()
        .map_err(|e| format!("Failed to execute Go compiler '{}': {}. Make sure Go is installed and in PATH.", go_cmd, e))?;
    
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

// Development logging (only in debug builds)
#[tauri::command]
fn log_dev_action(action: String, details: String) -> Result<(), String> {
    #[cfg(debug_assertions)]
    {
        use std::fs::OpenOptions;
        use std::io::Write;
        use std::time::SystemTime;
        
        let timestamp = SystemTime::now()
            .duration_since(SystemTime::UNIX_EPOCH)
            .unwrap()
            .as_secs();
        
        let log_entry = format!("[{}] ACTION: {} | DETAILS: {}\n", timestamp, action, details);
        
        if let Ok(mut file) = OpenOptions::new()
            .create(true)
            .append(true)
            .open("snappy-ide-dev.log")
        {
            let _ = file.write_all(log_entry.as_bytes());
        }
        
        // Also log to console in debug mode
        println!("[DEV LOG] {}: {}", action, details);
    }
    
    Ok(())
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
            compile_multi_language,
            run_executable,
            path_exists,
            create_directory,
            log_dev_action
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
