<template>
  <v-app>
    <v-main>
      <v-container class="mt-10">
        <v-card style="padding: 2rem;">
          <v-card-title>DBML → OpenAPI 3 Converter</v-card-title>
          <v-card-text>
            <div
              class="drop-zone"
              @dragover.prevent
              @dragenter.prevent
              @drop.prevent="handleDrop"
            >
              <p v-if="!file">Drag & Drop your .dbml file here, or click to select</p>
              <p v-else>{{ file.name }}</p>
              <v-file-input
                v-model="file"
                label="Select a .dbml file"
                accept=".dbml"
                :disabled="!!dbmlText"
                variant="outlined"
                class="file-input-hidden"
              ></v-file-input>
            </div>

            <v-textarea
              v-model="dbmlText"
              label="...or paste DBML text here"
              rows="10"
              :disabled="!!file"
              variant="outlined"
              class="mt-4"
            ></v-textarea>
          </v-card-text>

          <v-card-actions>
            <v-btn color="primary" @click="uploadFile" :disabled="!file && !dbmlText">
              Convert and Download
            </v-btn>
            <v-btn color="secondary" @click="resetInputs">
              Reset
            </v-btn>
          </v-card-actions>
        </v-card>

        <v-card v-if="previewJson" class="mt-4" style="max-height: 300px; overflow: hidden; position: relative;">
          <v-card-title>Preview JSON OpenAPI 3</v-card-title>
          <v-card-text class="preview-json">
            <pre>{{ previewJson }}</pre>
            <div class="fade-bottom"></div>
          </v-card-text>
        </v-card>

        <v-dialog v-model="errorDialog" max-width="400">
          <v-card>
            <v-card-title>Error</v-card-title>
            <v-card-text>{{ errorMessage }}</v-card-text>
            <v-card-actions>
              <v-btn color="primary" @click="errorDialog = false">Chiudi</v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref } from 'vue'

const file = ref(null)
const dbmlText = ref('')
const errorDialog = ref(false)
const errorMessage = ref('')
const previewJson = ref('')

const handleDrop = (event) => {
  const droppedFiles = event.dataTransfer.files
  if (!droppedFiles.length) return
  const dbmlFile = Array.from(droppedFiles).find(f => f.name.endsWith('.dbml'))
  if (dbmlFile) {
    file.value = dbmlFile
  } else {
    errorMessage.value = 'Only .dbml files are accepted'
    errorDialog.value = true
  }
}

const uploadFile = async () => {
  if (!file.value && !dbmlText.value) return

  const formData = new FormData()
  const endpoint = dbmlText.value ? '/convert-text' : '/convert-file'

  if (dbmlText.value) {
    formData.append('dbmlText', dbmlText.value)
  } else {
    formData.append('dbmlFile', file.value)
  }

  try {
    const response = await fetch(endpoint, { method: 'POST', body: formData })

    if (!response.ok) {
      let errJson = {}
      try {
        errJson = await response.json()
      } catch (e) {}
      throw new Error(`Conversion error: ${errJson.error || 'Unknown error'}\n`)
    }

    const blob = await response.blob()
    const text = await blob.text()
    previewJson.value = JSON.stringify(JSON.parse(text), null, 2)

    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = file.value ? file.value.name.replace(/\.dbml$/, '.json') : 'schema.json'
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(url)
  } catch (err) {
    errorMessage.value = err.message
    errorDialog.value = true
  }
}

const resetInputs = () => {
  file.value = null
  dbmlText.value = ''
  previewJson.value = ''
}
</script>

<style scoped>
.drop-zone {
  border: 2px dashed #ccc;
  border-radius: 4px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  position: relative;
  background: #fafafa;
  transition: background 0.2s;
}

.drop-zone:hover {
  background: #f0f0f0;
}

.file-input-hidden input {
  display: none;
}

.preview-json {
  max-height: 250px;
  overflow: auto;
  background: #f5f5f5;
  padding: 1rem 1rem 0rem 1rem;
  border-radius: 4px;
  font-size: 0.9rem;
  position: relative;
}

pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.fade-bottom {
  position: sticky;
  bottom: 0;
  display: block;
  height: 5rem;
  background: linear-gradient(rgba(245, 245, 245, 0), #f5f5f5);
  pointer-events: none;
}
</style>
