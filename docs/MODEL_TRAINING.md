# Local digit model

E. Alpaydin and C. Kaynak, 1998, [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This build uses scikit-learn's bundled 1,797-image subset. The fixture contains 40 rescaled labeled examples. The learned weights and test transformations are local derivatives. No visitor data is collected.

Use Python with scikit-learn 1.8.0, NumPy and threadpoolctl. From the repository root run

```powershell
python tools/train_digits.py
python tools/train_digits.py --evaluate
npm.cmd run build
npm.cmd test -- tests/algorithms.spec.js
```

The first command regenerates public/arena/digits.json and tests/digits.json. The second reads the exported six-decimal weights independently. Training uses a stratified 1,437 / 360 split with seed 42. Image intensities are scaled to 0–1. A bounding box above 0.08 is centered in a square and bilinearly resampled to 8 × 8. Training augments only the training subset with noise and stronger ink. A 48-unit ReLU hidden layer feeds ten logits. The Adam run reached its 230-iteration limit with a convergence warning.

The exported model correctly classified 351 of 360 held-out examples (97.5%). This measures a local split of the bundled subset. It is neither the original benchmark split nor a freehand accuracy estimate. Painted strokes can differ substantially. The browser averages alpha coverage, filters high-resolution ink before decimation, then applies the square crop and interpolation. A blank canvas yields no prediction.

Teach applies a single cross-entropy gradient step with learning rate 0.012 to the output weights and bias per click. The hidden layer remains fixed. No drawing or change to the model is persisted. Leaving the chamber reloads the original model.
