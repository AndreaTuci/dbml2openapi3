<template>
  <v-app>
    <v-main>
      <v-container class="mt-10">
        <v-card style="padding: 2rem;">
          <v-card-title>DBML → OpenAPI 3 Converter</v-card-title>
          <v-card-text>
            <v-file-input
              v-model="file"
              label="Seleziona un file .dbml"
              accept=".dbml"
              class="mb-4"
              :disabled="!!dbmlText"
              variant="outlined"
            ></v-file-input>

            <v-textarea
              v-model="dbmlText"
              label="Oppure incolla il contenuto DBML"
              rows="10"
              :disabled="!!file"
              variant="outlined"
            ></v-textarea>
          </v-card-text>
          <v-card-actions>
            <v-btn color="primary" @click="uploadFile" :disabled="!file && !dbmlText">
              Converti e Scarica
            </v-btn>
            <v-btn color="secondary" @click="resetInputs">
              Reset
            </v-btn>
          </v-card-actions>
        </v-card>

        <v-dialog v-model="errorDialog" max-width="400">
          <v-card>
            <v-card-title>Errore</v-card-title>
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
      } catch (e) {
        console.error('Errore nel parsing della risposta JSON:', e)
      }

      console.error('Errore payload:', errJson)
      throw new Error(`Errore nella conversione: ${errJson.error || 'Errore sconosciuto'}\n`)
    }

    const blob = await response.blob()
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
}
</script>
