package main

import (
	"fmt"
	"os"
	"os/exec"
	"strings"
)

func main() {
	fmt.Println("Building...")
	fmt.Println("Running tsc...")
	cmd := exec.Command("tsc")
	cmd.Run()

	homeDir, err := os.Getwd(); if err != nil {panic(err)}
	
	dirs, err := os.ReadDir(homeDir); if err != nil {panic(err)}

	for _, dir := range(dirs) {
		if dir.IsDir() {
			ExploreDir(homeDir + "/" + dir.Name())
		}
	}

	fmt.Println("Done!")
}

func ExploreDir(dirPath string) {
	subdirs, err := os.ReadDir(dirPath); if err != nil {panic(err)}

	for _, dir := range(subdirs) {
		if dir.IsDir() {
			ExploreDir(dirPath + "/" + dir.Name())
		}

		if strings.Contains(dir.Name(), ".js") {
			FixImportsForFile(dirPath + "/" + dir.Name())
		}
	}
}

func FixImportsForFile(filePath string) {
	file, err := os.ReadFile(filePath); if err != nil {panic(err)}

	var fileContents string = string(file)
	fileLines := strings.Split(fileContents, "\n")

	for idx, line := range(fileLines) {
		if strings.Contains(line, "import") && strings.Contains(line, "from") && !strings.Contains(line, ".js") {
			fmt.Println("fixing file", filePath, "...")
			newLine := strings.TrimSuffix(line, "\";")
			newLine += ".js\";"
			fileLines[idx] = newLine
		}
	}

	newFileContents := strings.Join(fileLines, "\n")
	err = os.WriteFile(filePath, []byte(newFileContents), os.ModeAppend)
	if err != nil {
		panic(err)
	}
}